import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPlan } from "./ds-run.mjs";

export async function renderPlan(file) {
  const plan = await loadPlan(file, false);
  if (plan.schemaVersion !== 4) throw new Error("Coverage rendering requires a version 4 plan");
  const markdown = path.join(path.dirname(file), "ds-plan.md");
  const current = await readFile(markdown, "utf8").catch(error => {
    if (error.code === "ENOENT") return "# برنامهٔ دیزاین‌سیستم\n";
    throw error;
  });
  const escape = value => String(value).replaceAll("|", "\\|").replace(/\r?\n/g, " ");
  const rows = plan.coverageMatrix.map(row => `| ${escape(row.requirementId)} | ${escape(row.briefRef)} | ${escape(row.need)} | ${row.coveredBy.map(escape).join("، ")} |`);
  const section = ["<!-- coverage-matrix:start -->", "## ماتریس پوشش نیازها", "", "| شناسه نیاز | مرجع بریف | نیاز | پوشش |", "| --- | --- | --- | --- |", ...rows, "<!-- coverage-matrix:end -->"].join("\n");
  const marker = /<!-- coverage-matrix:start -->[\s\S]*?<!-- coverage-matrix:end -->/;
  let result = marker.test(current) ? current.replace(marker, section) : current.trimEnd() + "\n\n" + section + "\n";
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
