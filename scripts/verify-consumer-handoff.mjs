import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { npm, readJson, validate, writeJson } from "./ds-run.mjs";

const args = process.argv.slice(2);
const reuseIndex = args.indexOf("--reuse-deps");
const reuseGallery = reuseIndex >= 0 ? args[reuseIndex + 1] : undefined;
if (reuseIndex >= 0) args.splice(reuseIndex, 2);
const [archiveArg, reportArg] = args;
const archive = archiveArg && path.resolve(archiveArg);
const report = { status: "FAIL", checks: [] };
let consumer;
let stage = "arguments";
try {
  if (!archive || args.length > 2 || (reuseIndex >= 0 && !reuseGallery)) throw new Error("Usage: node scripts/verify-consumer-handoff.mjs <archive.zip> [report.json] [--reuse-deps <gallery>]");
  report.archive = path.basename(archive);
  report.archiveHash = createHash("sha256").update(await readFile(archive)).digest("hex");
  consumer = await mkdtemp(path.join(os.tmpdir(), "ds-consumer-"));
  stage = "ZIP extraction";
  execFileSync("python", ["-c", String.raw`
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import shutil
import stat
import sys
with ZipFile(sys.argv[1]) as archive:
    for item in archive.infolist():
        name = PurePosixPath(item.filename)
        if name.parts[:1] not in {("design-system",), ("nasr-app",)} and item.filename not in {"ds-contract.json", "ds-plan.json", "USAGE.md"}:
            continue
        if name.is_absolute() or ".." in name.parts or chr(92) in item.filename or ":" in item.filename or stat.S_ISLNK(item.external_attr >> 16):
            raise ValueError(f"Unsafe archive path: {item.filename}")
        if item.is_dir():
            continue
        parts = name.parts[1:] if name.parts[:1] == ("nasr-app",) else name.parts
        target = Path(sys.argv[2]).joinpath(*parts)
        target.parent.mkdir(parents=True, exist_ok=True)
        with archive.open(item) as source, target.open("xb") as destination:
            shutil.copyfileobj(source, destination)
`, archive, consumer], { stdio: "inherit" });

  stage = "contract and USAGE";
  const contract = await readJson(path.join(consumer, "ds-contract.json"));
  await validate(contract, "contract");
  report.runId = contract.runId;
  report.planHash = contract.planHash;
  const usage = await readFile(path.join(consumer, "USAGE.md"), "utf8");
  const { installPath, entryPoint, aliases, dependencies, cssImportOrder, globalStyles } = contract.integration;
  if (installPath !== "src/design-system" || !usage.includes(installPath)) throw new Error("USAGE must document the contract installation path");
  const exports = contract.showcases.map(({exportName,importPath}, index) => ({
    exportName, importPath, alias: `DSExport${index}`,
  }));
  if (!exports.some(({exportName}) => exportName === "AppShell")) throw new Error("Contract does not expose AppShell");
  for (const {exportName} of exports) {
    if (!usage.includes(exportName)) throw new Error("USAGE does not document contract export: " + exportName);
  }
  const imports = exports.map(({exportName,importPath,alias}) =>
    `import { ${exportName} as ${alias} } from ${JSON.stringify(importPath)};`);
  const source = path.join(consumer, "src");
  await rm(path.join(source, "design-system"), { recursive: true, force: true });
  await rename(path.join(consumer, "design-system"), path.join(source, "design-system"));
  const contractImports = imports.join("\n");
  const referenced = exports.map(({alias}) => alias).join(",");
  await writeFile(path.join(source, "app", "contract-exports.tsx"), `${contractImports}\nexport const contractExports = [${referenced}];\n`);
  report.checks.push("ZIP, contract and USAGE");
  stage = "npm install";
  if (reuseGallery) {
    const appManifest = await readJson(path.join(consumer, "package.json"));
    const cachedManifest = await readJson(path.join(reuseGallery, "package.json"));
    for (const [name, version] of Object.entries(appManifest.dependencies ?? {})) {
      if (cachedManifest.dependencies?.[name] !== version) throw new Error(`Cached dependency mismatch: ${name}`);
    }
    await cp(path.join(reuseGallery, "node_modules"), path.join(consumer, "node_modules"), { recursive: true, verbatimSymlinks: true });
    report.checks.push("reused version-matched offline dependency tree");
  } else {
    npm(consumer, ["ci", "--prefer-offline", "--no-audit", "--no-fund"], true);
  }
  report.checks.push(stage);
  stage = "TypeScript";
  execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"], { cwd: consumer, stdio: "inherit" });
  report.checks.push(stage);
  stage = "Next.js production build";
  npm(consumer, ["run", "build"]);
  const galleryHtml = await readFile(path.join(consumer, ".next/server/app/gallery.html"), "utf8");
  const plan = await readJson(path.join(consumer, "ds-plan.json"));
  if (!galleryHtml.includes('data-ds-showcase="app-shell"')) throw new Error("Consumer gallery did not render AppShell");
  const pattern = plan.items.find(({id}) => id !== "app-shell");
  if (!pattern || !galleryHtml.includes(`data-ds-showcase="${pattern.id}"`)) throw new Error("Consumer gallery did not render a planned reusable pattern");
  report.checks.push(stage, `AppShell + ${pattern.id} rendered; all contract exports resolve`);
  report.status = "PASS";
} catch (error) {
  report.failure = { stage, message: error.message };
  process.exitCode = 1;
} finally {
  if (consumer) await rm(consumer, { recursive: true, force: true, maxRetries: 4, retryDelay: 200 });
  if (reportArg) await writeJson(path.resolve(reportArg), report);
  console.log(JSON.stringify(report, null, 2));
}
