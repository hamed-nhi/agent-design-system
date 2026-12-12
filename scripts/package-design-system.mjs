import { isDeepStrictEqual } from "node:util";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { baseStylesImport, loadPlan, readJson, root, runPaths, sourceHash, themeOverridesFile, themeStylesImport, validate } from "./ds-run.mjs";

const [runId] = process.argv.slice(2);
try {
  const plan = await loadPlan(runPaths(runId, "").planFile);
  const { run, gallery, verification } = runPaths(runId, plan.project);
  const report = await readJson(verification);
  if (report.status !== "READY" || report.runId !== runId || report.project !== (plan.project.slug ?? plan.project) ||
      report.planHash !== plan.approval.planHash || !report.prototypePages?.length || report.sourceHash !== await sourceHash(gallery)) {
    throw new Error("A READY report covering the Nasr prototype and current gallery source is required");
  }
  if (plan.schemaVersion === 4 && ["visibleContent", "shellPagination", "contrast", "lint", "accessibility", "sourceIntegrity"].some(name => report.gates?.[name]?.status !== "PASS")) {
    throw new Error("All six verification gates must pass for schema version 4");
  }
  const contract = await readJson(path.join(run, "ds-contract.json"));
  await validate(contract, "contract");
  const themed = Boolean(plan.themeOverrides?.length || plan.darkThemeOverrides?.length);
  if (plan.schemaVersion === 2 || themed || contract.integration.cssImportOrder || contract.integration.themeOverridesFile) {
    const expectedOrder = themed && plan.schemaVersion !== 4 ? [baseStylesImport, themeStylesImport] : [baseStylesImport];
    if (contract.integration.themeOverridesFile !== (themed ? themeOverridesFile : null) ||
        JSON.stringify(contract.integration.cssImportOrder) !== JSON.stringify(expectedOrder)) {
      throw new Error("Delivery contract stylesheet paths or import order do not match the approved plan");
    }
  }
  if (contract.schemaVersion !== plan.schemaVersion || contract.designSystem !== plan.designSystem ||
      contract.runId !== runId || !isDeepStrictEqual(contract.project, plan.project) || !isDeepStrictEqual(contract.foundation, plan.foundation) ||
      contract.planHash !== plan.approval.planHash || contract.showcases.length !== plan.items.length ||
      plan.items.some(({ id, states }) => {
        const showcase = contract.showcases.find((entry) => entry.id === id);
        return !showcase || states.length !== showcase.states.length || states.some((state) => !showcase.states.includes(state));
      })) {
    throw new Error("Delivery contract does not match the approved plan");
  }
  const manifest = await readJson(path.join(gallery, "package.json"));
  for (const [name, version] of Object.entries(contract.integration.dependencies)) {
    if (manifest.dependencies[name] !== version) throw new Error(`Contract dependency does not match the gallery: ${name}`);
  }
  const config = ts.getParsedCommandLineOfConfigFile(path.join(gallery, "tsconfig.json"), {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: ({ messageText }) => { throw new Error(ts.flattenDiagnosticMessageText(messageText, "\n")); },
  });
  const program = ts.createProgram(config.fileNames, config.options);
  const checker = program.getTypeChecker();
  for (const { id, importPath, exportName } of contract.showcases) {
    const resolved = ts.resolveModuleName(importPath, path.join(gallery, "src/app/gallery/showcases.tsx"), config.options, ts.sys).resolvedModule;
    const source = resolved && program.getSourceFile(resolved.resolvedFileName);
    const module = source && checker.getSymbolAtLocation(source);
    const exported = module && checker.getExportsOfModule(module).find((symbol) => symbol.getName() === exportName);
    const value = exported && (exported.flags & ts.SymbolFlags.Alias) ? checker.getAliasedSymbol(exported) : exported;
    if (!value || !(value.flags & ts.SymbolFlags.Value)) {
      throw new Error(`Contract showcase ${id} has no runtime export ${exportName} in ${importPath}`);
    }
  }
  const exports = path.join(root, "exports");
  await mkdir(exports, { recursive: true });
  const projectSlug = plan.project.slug ?? plan.project;
  const archiveId = runId === projectSlug || runId.startsWith(`${projectSlug}-`) ? runId : `${projectSlug}-${runId}`;
  const destination = path.join(exports, `${archiveId}-ds.zip`);
  const candidate = path.join(run, `.${runId}-${process.pid}.candidate.zip`);
  const consumerReport = path.join(run, "consumer-verification.json");
  const deliveryReport = path.join(run, "delivery.json");
  await rm(candidate, { force: true });
  execFileSync("python", ["-c", String.raw`
from pathlib import Path
from sys import argv
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
from io import BytesIO

app, metadata, destination = map(Path, argv[1:4])
source = app / "src/design-system"
theme = argv[4]
excluded = {"node_modules", ".next", ".git"}
entries = {}
for file in sorted(source.rglob("*")):
    rel = file.relative_to(source)
    if any(part.lower() in excluded or part.lower().startswith(".env") for part in rel.parts):
        continue
    if file.is_symlink():
        raise ValueError(f"Unexpected symlink: {file}")
    if file.is_file():
        entries["design-system/" + rel.as_posix()] = file.read_bytes()
for name in ("ds-plan.json", "ds-contract.json", "USAGE.md", "decisions-log.md"):
    entries[name] = (metadata / name).read_bytes()
entries["install-design-system.mjs"] = Path(argv[5]).read_bytes()
for file in sorted((app / "src").rglob("*")):
    rel = file.relative_to(app)
    if any(part.lower() in excluded or part.lower().startswith(".env") for part in rel.parts):
        continue
    if file.is_symlink():
        raise ValueError(f"Unexpected symlink: {file}")
    if file.is_file():
        entries["nasr-app/" + rel.as_posix()] = file.read_bytes()
for name in ("README.md", ".gitignore", "package.json", "package-lock.json", "tsconfig.json", "next.config.ts", "eslint.config.mjs"):
    entries["nasr-app/" + name] = (app / name).read_bytes()
if not {"design-system/index.ts", "design-system/styles/index.css"} <= entries.keys():
    raise ValueError("Missing design system entry point or styles")
if (metadata / "ds-contract.json").exists():
    import json
    contract = json.loads((metadata / "ds-contract.json").read_text(encoding="utf-8"))
    token_export = contract.get("integration", {}).get("tokenExportFile")
    if token_export:
        path = "design-system/" + token_export
        if path not in entries:
            raise ValueError(f"Missing contract token export: {path}")
if theme and "design-system/" + theme not in entries:
    raise ValueError("Missing approved theme override stylesheet")
payload = BytesIO()
with ZipFile(payload, "w", compression=ZIP_DEFLATED) as archive:
    for name in sorted(entries):
        archive.writestr(ZipInfo(name), entries[name], compress_type=ZIP_DEFLATED)
with ZipFile(payload) as archive:
    if archive.testzip() is not None:
        raise ValueError("ZIP verification failed")
with destination.open("xb") as output:
    output.write(payload.getbuffer())
`, gallery, run, candidate, themed ? themeOverridesFile : "", path.join(root, "scripts", "install-design-system.mjs")], { stdio: "inherit" });
  try {
    execFileSync(process.execPath, [path.join(root, "scripts", "verify-consumer-handoff.mjs"), candidate, consumerReport, "--reuse-deps", gallery], { stdio: "inherit" });
    const consumer = await readJson(consumerReport);
    const bytes = await readFile(candidate);
    const zipHash = createHash("sha256").update(bytes).digest("hex");
    if (consumer.status !== "PASS" || consumer.runId !== runId || consumer.planHash !== plan.approval.planHash || consumer.archiveHash !== zipHash) {
      throw new Error("Independent consumer test did not pass for these exact ZIP bytes");
    }
    // Refuse to replace an existing versioned export.
    await copyFile(candidate, destination, constants.COPYFILE_EXCL);
    await rm(candidate);
    await writeFile(deliveryReport, JSON.stringify({ runId, planHash: plan.approval.planHash, zip: path.basename(destination), zipHash, consumerStatus: consumer.status }, null, 2) + "\n");
  } catch (error) {
    await rm(candidate, { force: true });
    throw error;
  }
  console.log(destination);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
