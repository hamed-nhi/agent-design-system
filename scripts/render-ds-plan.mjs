import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPlan, root } from "./ds-run.mjs";

async function themePalette(plan) {
  if (!plan.designSystem) {
    const themes = plan.discoverySummary?.themeMode === "dual" ? ["light", "dark"] : [plan.discoverySummary?.themeMode === "dark" ? "dark" : "light"];
    const selected = Object.fromEntries(themes.map(theme => [theme, plan.discoverySummary?.themePalette?.[theme]]));
    for (const [theme, colors] of Object.entries(selected)) {
      if (!colors || ![colors.primary, colors.accent].every(value => /^#[0-9a-f]{6}$/i.test(value ?? ""))) {
        throw new Error(`Build-new plans must define primary and accent hex codes for the ${theme} theme`);
      }
    }
    return selected;
  }
  const catalog = JSON.parse(await readFile(path.join(root, "catalog", `${plan.designSystem}-catalog.json`), "utf8"));
  const tokens = new Map(catalog.tokens.map(({ name, value }) => [name, value]));
  const resolve = (token, overrides, seen = new Set()) => {
    if (seen.has(token)) throw new Error(`Cyclic theme token: ${token}`);
    const value = new Map(overrides.map(({ token: name, value }) => [name, value])).get(token) ?? tokens.get(token);
    if (typeof value !== "string") throw new Error(`Cannot resolve theme color ${token}`);
    const match = value.match(/^var\((--[^)]+)\)$/);
    if (!match) return value;
    return resolve(match[1], overrides, new Set([...seen, token]));
  };
  const themes = plan.discoverySummary?.themeMode === "dual" ? ["light", "dark"] : [plan.discoverySummary?.themeMode === "dark" ? "dark" : "light"];
  const result = Object.fromEntries(themes.map(theme => {
    const overrides = theme === "dark" ? [...(plan.themeOverrides ?? []), ...(plan.darkThemeOverrides ?? [])] : (plan.themeOverrides ?? []);
    return [theme, {
      primary: resolve("--ds-color-background-primary", overrides),
      accent: resolve("--ds-color-primary-600", overrides),
    }];
  }));
  for (const [theme, colors] of Object.entries(result)) {
    if (![colors.primary, colors.accent].every(value => /^#[0-9a-f]{6}$/i.test(value))) {
      throw new Error(`Could not resolve primary and accent hex codes for the ${theme} theme`);
    }
  }
  return result;
}

export async function renderPlan(file) {
  const plan = await loadPlan(file, false);
  if (plan.schemaVersion !== 4) throw new Error("Coverage rendering requires a version 4 plan");
  const markdown = path.join(path.dirname(file), "ds-plan.md");
  const current = await readFile(markdown, "utf8").catch(error => {
    if (error.code === "ENOENT") return "# برنامهٔ دیزاین‌سیستم\n";
    throw error;
  });
  const escape = value => String(value).replaceAll("|", "\\|").replace(/\r?\n/g, " ");
  const colors = await themePalette(plan);
  const palette = ["<!-- theme-palette:start -->", "## رنگ‌های پیشنهادی هر تم", "", "| تم | رنگ اصلی | رنگ تأکیدی |", "| --- | --- | --- |",
    ...Object.entries(colors).map(([theme, values]) => `| ${theme === "light" ? "روشن" : "تیره"} | ${values.primary} | ${values.accent} |`),
    "<!-- theme-palette:end -->"].join("\n");
  const paletteMarker = /<!-- theme-palette:start -->[\s\S]*?<!-- theme-palette:end -->/;
  let result = paletteMarker.test(current) ? current.replace(paletteMarker, palette) : current.trimEnd() + "\n\n" + palette + "\n";
  const rows = plan.coverageMatrix.map(row => `| ${escape(row.requirementId)} | ${escape(row.briefRef)} | ${escape(row.need)} | ${row.coveredBy.map(escape).join("، ")} |`);
  const section = ["<!-- coverage-matrix:start -->", "## ماتریس پوشش نیازها", "", "| شناسه نیاز | مرجع بریف | نیاز | پوشش |", "| --- | --- | --- | --- |", ...rows, "<!-- coverage-matrix:end -->"].join("\n");
  const marker = /<!-- coverage-matrix:start -->[\s\S]*?<!-- coverage-matrix:end -->/;
  result = marker.test(result) ? result.replace(marker, section) : result.trimEnd() + "\n\n" + section + "\n";
  const principles = ["<!-- design-principles:start -->", "## اصول طراحی", "", ...(plan.designPrinciples ?? []).map(({title, decision, source}) => `- **${escape(title)}:** ${escape(decision)} (${escape(source)})`), "<!-- design-principles:end -->"].join("\n");
  const principleMarker = /<!-- design-principles:start -->[\s\S]*?<!-- design-principles:end -->/;
  result = principleMarker.test(result) ? result.replace(principleMarker, principles) : result.trimEnd() + "\n\n" + principles + "\n";
  await writeFile(markdown, result);
  return markdown;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage: node scripts/render-ds-plan.mjs <plan.json>");
    console.log(await renderPlan(process.argv[2]));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
