import { cp, mkdir, lstat, readdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { createProject } from "./generator.mjs";
import { exportTokens } from "./dtcg-export.mjs";
import { baseStylesImport, loadPlan, npm, root, runPaths, runs, themeOverridesFile, themeStylesImport } from "./ds-run.mjs";

try {
  const { positionals: [runId], values } = parseArgs({
    allowPositionals: true, options: { prune: { type: "boolean" }, "reuse-deps": {type:"string"} },
  });
  if (!runId) throw new Error("Usage: node scripts/build-ds-gallery.mjs <run-id> [--prune]");
  const { run, planFile } = runPaths(runId, "");
  const plan = await loadPlan(planFile);
  if (plan.strategy === "build-new") throw new Error("This gallery builder requires an installed catalog and does not support build-new");
  const hasThemes = Boolean(plan.themeOverrides?.length || plan.darkThemeOverrides?.length);
  const shell = plan.discoverySummary?.appShell;
  const shellPlan = typeof shell === "object" ? shell : null;
  if (shellPlan && !plan.items.some(item => item.id === shellPlan.showcaseId && item.states.join() === "default")) {
    throw new Error("AppShell must reference a default-only plan item");
  }
  const authored = path.join(run, "authored");
  await readFile(path.join(authored, "showcases.tsx"));
  if (values.prune) {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const realRuns = await realpath(runs);
    if (path.relative(await realpath(root), realRuns) !== path.join("generated", "ds-runs")) {
      throw new Error("Refusing to prune outside the repository run directory");
    }
    for (const entry of await readdir(runs, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === runId || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(entry.name)) continue;
      const old = path.join(runs, entry.name);
      const marker = await lstat(path.join(old, "verification.json")).catch((error) => {
        if (error.code !== "ENOENT") throw error;
      });
      if (marker?.isFile() && marker.mtimeMs < cutoff) {
        const resolved = await realpath(old);
        if (path.relative(realRuns, resolved) !== entry.name) throw new Error(`Unexpected prune path: ${old}`);
        await rm(resolved, { recursive: true });
      }
    }
  }
  const gallery = await createProject({
    name: `${plan.project.slug ?? plan.project}-gallery`, designSystem: plan.designSystem, outputRoot: run,
  });
  if (hasThemes) {
    const layout = path.join(gallery, "src", "app", "layout.tsx");
    const source = await readFile(layout, "utf8");
    const baseImport = `import "${baseStylesImport}";`;
    if (!source.includes(baseImport)) throw new Error("Base design-system stylesheet import missing from generated layout");
    if (plan.schemaVersion !== 4) await writeFile(layout, source.replace(baseImport, `${baseImport}\nimport "${themeStylesImport}";`));
  }
  if (plan.schemaVersion === 4) {
    const styles = path.join(gallery, "src/design-system/styles");
    const overrides = path.join(styles, "custom-overrides.css");
    await writeFile(overrides, "/* Consumer-owned overrides. Preserve this file during updates. */\n", {flag:"wx"}).catch(error => {
      if (error.code !== "EEXIST") throw error;
    });
    const index = path.join(styles, "index.css");
    const css = await readFile(index, "utf8");
    const imports = `${hasThemes ? '@import "./theme-overrides.css";\n' : ''}@import "./custom-overrides.css";\n`;
    const lastImport = [...css.matchAll(/^@import[^\n]*\n/gm)].at(-1);
    if (!lastImport) throw new Error("Base styles must contain imports");
    const insert = lastImport.index + lastImport[0].length;
    await writeFile(index, css.slice(0, insert) + imports + css.slice(insert));
  }
  const app = path.join(gallery, "src/app");
  const project = typeof plan.project === "string" ? {displayName: plan.project, subtitle: "", slug: plan.project} : plan.project;
  const catalog = JSON.parse(await readFile(path.join(root, "catalog", plan.designSystem + "-catalog.json"), "utf8"));
  const tokens = new Map(catalog.tokens.filter(t => t.global && t.scope.includes(":root")).map(t => [t.name, t.value]));
  for (const override of plan.themeOverrides ?? []) tokens.set(override.token, override.value);
  const { scales, ...defaultFoundation } = JSON.parse(await readFile(path.join(root, "catalog", plan.designSystem + "-foundation.json"), "utf8"));
  const foundation = { ...defaultFoundation, ...plan.foundation };
  foundation.buttonText = "--ds-color-text-on-primary";
  function resolveWith(source, token, seen = new Set()) {
    if (!source.has(token) || seen.has(token)) throw new Error("Unresolved foundation token: " + token);
    return source.get(token).replace(/var\((--[\w-]+)\)/g, (_, key) => resolveWith(source, key, new Set([...seen, token])));
  }
  const resolve = token => resolveWith(tokens, token);
  const foundationValues = Object.fromEntries(Object.entries(foundation).map(([role, token]) => [role, {token, value: resolve(token)}]));
  const darkTokens = new Map(tokens);
  for (const override of plan.darkThemeOverrides ?? []) darkTokens.set(override.token, override.value);
  if (plan.darkThemeOverrides?.length) {
    const explicitDark = new Set(plan.darkThemeOverrides.map(({ token }) => token));
    if (!explicitDark.has("--ds-color-outline-0") && darkTokens.has("--ds-color-background-surface-2")) {
      darkTokens.set("--ds-color-outline-0", "var(--ds-color-background-surface-2)");
    }
    if (!explicitDark.has("--ds-color-outline-1") && darkTokens.has("--ds-color-background-surface-3")) {
      darkTokens.set("--ds-color-outline-1", "var(--ds-color-background-surface-3)");
    }
    if (!explicitDark.has("--ds-color-outline-3") && darkTokens.has("--ds-color-outline-2")) {
      darkTokens.set("--ds-color-outline-3", "var(--ds-color-outline-2)");
    }
  }
  const darkResolve = token => resolveWith(darkTokens, token);
  const darkValues = Object.fromEntries(Object.entries(foundation).map(([role, token]) => [role, {token, value: darkResolve(token)}]));
  const foundationScales = Object.fromEntries(
    Object.entries(scales ?? {}).map(([group, names]) => [
      group, names.map(token => ({token, value: resolve(token)})),
    ]),
  );
  const dtcg = exportTokens(tokens, resolve);
  if (hasThemes) {
    const declarations = source => [...source.keys()].filter(name => name.startsWith("--ds-color-")).map(name => `  ${name}: ${resolveWith(source, name)};`).join("\n");
    const lightRule = `:root, [data-theme="light"] {\n${declarations(tokens)}\n}\n`;
    const darkRule = plan.darkThemeOverrides?.length ? `[data-theme="dark"] {\n${declarations(darkTokens)}\n}\n` : "";
    await writeFile(path.join(gallery, "src", "design-system", themeOverridesFile), lightRule + darkRule, {flag:"wx"});
    dtcg.themes = {light: exportTokens(tokens, resolve).tokens, ...(plan.darkThemeOverrides?.length ? {dark: exportTokens(darkTokens, darkResolve).tokens} : {})};
  }
  await writeFile(path.join(gallery, "src/design-system/tokens.dtcg.json"), JSON.stringify(dtcg, null, 2) + "\n");
  await writeFile(path.join(app, "identity.json"), JSON.stringify({
    ...project, density: plan.discoverySummary?.density ?? "", values: foundationValues, themeMode: plan.discoverySummary?.themeMode ?? "light", themeValues: {light: foundationValues, ...(plan.darkThemeOverrides?.length ? {dark: darkValues} : {})}, itemThemes: Object.fromEntries(plan.items.filter(item => item.theme).map(item => [item.id, item.theme])),
    appShell: shellPlan, typographySpecimens: plan.discoverySummary?.typographySpecimens ?? [],
    usageGuidelines: plan.discoverySummary?.usageGuidelines ?? [],
    scales: foundationScales, principles: plan.designPrinciples ?? [], viewports: Object.fromEntries(plan.items.filter(item => item.viewport).map(item => [item.id, item.viewport])),
    revision: { runId, planHash: plan.approval.planHash, version: runId.match(/(?:^|-)v([\d.]+)$/)?.[1] ?? null, status: plan.approval.status, approvedAt: plan.approval.approvedAt },
  }, null, 2));
  await mkdir(path.join(app, "starter"), {recursive:true});
  await cp(path.join(app, "page.tsx"), path.join(app, "starter/page.tsx"));
  await cp(path.join(app, "page.module.css"), path.join(app, "starter/page.module.css"));
  await writeFile(path.join(app, "page.tsx"), 'export { default } from "./gallery/page";\n');
  const layoutFile = path.join(app, "layout.tsx");
  const layoutText = await readFile(layoutFile, "utf8");
  await writeFile(layoutFile, 'import identity from "./identity.json";\n' + layoutText.replace(/title: \{ default: .*? \},/, "title: identity.displayName,").replace('description: "پروژهٔ پایه"', "description: identity.subtitle"));
  const galleryRoute = path.join(gallery, "src", "app", "gallery");
  await cp(path.join(root, "templates", "ds-gallery", "src", "app", "gallery"), galleryRoute, { recursive: true });
  await cp(path.join(authored, "showcases.tsx"), path.join(galleryRoute, "showcases.tsx"));
  const patterns = path.join(authored, "patterns");
  const patternDirectory = await lstat(patterns).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (patternDirectory) {
    if (!patternDirectory.isDirectory()) throw new Error("Expected authored/patterns to be a directory");
    await cp(patterns, path.join(gallery, "src", "design-system", "patterns"), { recursive: true });
  }
  if (values["reuse-deps"]) {
    const cachedPlan = await loadPlan(runPaths(values["reuse-deps"], "").planFile);
    const cached = runPaths(values["reuse-deps"], cachedPlan.project).gallery;
    for (const file of ["package-lock.json", "package.json"]) {
      const previous = JSON.parse(await readFile(path.join(cached,file), "utf8"));
      const current = JSON.parse(await readFile(path.join(gallery,file), "utf8"));
      previous.name = current.name;
      if (previous.packages?.[""] && current.packages?.[""]) previous.packages[""].name = current.packages[""].name;
      if (JSON.stringify(previous) !== JSON.stringify(current)) throw new Error("Dependency cache manifest mismatch: "+file);
    }
    await cp(path.join(cached,"node_modules"),path.join(gallery,"node_modules"),{recursive:true,verbatimSymlinks:true});
  } else npm(gallery, ["ci", "--prefer-offline", "--no-audit", "--no-fund"]);
  console.log(`Gallery scaffolded at ${gallery}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
