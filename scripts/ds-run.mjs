import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import postcss from "postcss";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const runs = path.join(root, "generated", "ds-runs");
export const baseStylesImport = "@/design-system/styles/index.css";
export const themeOverridesFile = "styles/theme-overrides.css";
export const themeStylesImport = `@/design-system/${themeOverridesFile}`;
export const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
export const writeJson = (file, value) => writeFile(file, JSON.stringify(value, null, 2) + "\n");
const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);

export async function validate(value, name) {
  const check = ajv.compile(await readJson(path.join(root, "schemas", `ds-${name}.schema.json`)));
  if (!check(value)) throw new Error(ajv.errorsText(check.errors));
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value !== null && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function planHash({ approval, ...plan }) {
  return createHash("sha256").update(canonical(plan)).digest("hex");
}

export async function loadPlan(file, approved = true) {
  const plan = await readJson(file);
  await validate(plan, "plan");
  if ((plan.strategy === "build-new") !== (plan.designSystem === null)) {
    throw new Error("Select the catalog for reuse/theming, or set designSystem to null for build-new");
  }
  const overrides = plan.themeOverrides ?? [];
  const darkOverrides = plan.darkThemeOverrides ?? [];
  if (["dual", "dark"].includes(plan.discoverySummary?.themeMode) && !darkOverrides.length) {
    throw new Error("Dark and dual modes require explicit darkThemeOverrides");
  }
  if (darkOverrides.length && !["dual", "dark"].includes(plan.discoverySummary?.themeMode)) {
    throw new Error("Dark theme overrides require dark or dual mode");
  }
  if ((overrides.length || darkOverrides.length) && plan.strategy !== "theme-and-extend") {
    throw new Error("Only theme-and-extend plans can override catalog tokens");
  }
  if (overrides.length || darkOverrides.length) {
    const catalog = await readJson(path.join(root, "catalog", "nasr-catalog.json"));
    const rootTokens = catalog.tokens.filter(({ global, scope }) => global && scope.includes(":root")).map(({ name }) => name);
    for (const group of [overrides, darkOverrides]) {
    const tokens = new Set(rootTokens);
    for (const { token, value } of group) {
      if (!tokens.delete(token)) throw new Error(`Unknown or duplicate root token: ${token}`);
      if (!value.trim() || /[;{}\\]|\/\*|\burl\s*\(/i.test(value)) throw new Error(`Invalid CSS value for ${token}`);
      const rule = postcss.parse(`:root { ${token}: ${value}; }`).first;
      if (rule.nodes.length !== 1 || rule.first.type !== "decl" || rule.first.important) {
        throw new Error(`Expected a single CSS value for ${token}`);
      }
    }
    }
  }
  if (new Set(plan.items.map(({ id }) => id)).size !== plan.items.length ||
      new Set(plan.requirements.map(({ id }) => id)).size !== plan.requirements.length) {
    throw new Error("Duplicate plan item or requirement ID");
  }
  const requirements = new Set(plan.requirements.map(({ id }) => id));
  if (plan.schemaVersion === 4) {
    const catalog = await readJson(path.join(root, "catalog", `${plan.designSystem}-catalog.json`));
    const available = new Set([
      ...plan.items.map(({ id }) => id),
      ...catalog.tokens.filter(({ global }) => global).map(({ name }) => name),
      ...catalog.components.map(({ name }) => name),
    ]);
    for (const requirement of plan.requirements) {
      if (!plan.coverageMatrix.some(row => row.requirementId === requirement.id)) {
        throw new Error(`Requirement lacks coverage: ${requirement.id}`);
      }
    }
    for (const row of plan.coverageMatrix) {
      if (!requirements.has(row.requirementId)) throw new Error(`Unknown coverage requirement: ${row.requirementId}`);
      for (const id of row.coveredBy) if (!available.has(id)) throw new Error(`Unknown coverage target: ${id}`);
    }
  }
  for (const item of plan.items) {
    if (item.requirementIds.some((id) => !requirements.has(id))) {
      throw new Error(`Unknown requirement reference in ${item.id}`);
    }
  }
  if (approved && plan.conflicts.some(({ resolution }) => !resolution?.trim())) {
    throw new Error("All logged conflicts must have a recorded resolution before approval");
  }
  if (approved && (plan.approval.status !== "approved" || plan.approval.planHash !== planHash(plan))) {
    throw new Error("Plan is unapproved or its contents changed after approval");
  }
  return plan;
}

export function runPaths(runId, project) {
  if (typeof runId !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(runId)) {
    throw new Error("Invalid run ID");
  }
  const run = path.join(runs, runId);
  const gallery = path.join(run, `${project?.slug ?? project}-gallery`);
  return { run, gallery, planFile: path.join(run, "ds-plan.json"), verification: path.join(run, "verification.json") };
}

export function npm(cwd, args, capture = false) {
  const options = { cwd, stdio: capture ? "pipe" : "inherit", encoding: "utf8" };
  try {
    const output = process.env.npm_execpath
      ? execFileSync(process.execPath, [process.env.npm_execpath, ...args], options)
      : execFileSync("npm", args, { ...options, shell: process.platform === "win32" });
    if (capture) process.stdout.write(output);
  } catch (error) {
    const detail = [error.stdout, error.stderr].filter(Boolean).join("\n").trim();
    throw new Error(detail ? `${error.message}\n${detail}` : error.message);
  }
}

export async function sourceHash(gallery) {
  const hash = createHash("sha256");
  async function visit(name) {
    const file = path.join(gallery, name);
    if (!name.includes("/") && name !== "src") {
      hash.update(JSON.stringify([name, createHash("sha256").update(await readFile(file)).digest("hex")]));
      return;
    }
    for (const entry of (await readdir(file, { withFileTypes: true })).sort((a, b) => a.name < b.name ? -1 : 1)) {
      const child = `${name}/${entry.name}`;
      if (entry.isDirectory()) await visit(child);
      else if (entry.isFile()) {
        hash.update(JSON.stringify([child, createHash("sha256").update(await readFile(path.join(gallery, child))).digest("hex")]));
      } else throw new Error(`Unsupported source entry: ${child}`);
    }
  }
  for (const name of ["src", "README.md", ".gitignore", "package.json", "package-lock.json", "tsconfig.json", "next.config.ts", "eslint.config.mjs"]) {
    await visit(name);
  }
  return hash.digest("hex");
}
