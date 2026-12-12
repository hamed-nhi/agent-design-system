import * as fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const starterFiles = [".gitignore", "eslint.config.mjs", "next.config.ts", "package.json", "package-lock.json", "README.md", "tsconfig.json", "src"];
const excluded = /^(?:node_modules|\.next|\.git|\.env(?:\..*)?)$/i;

function slug(value, label) {
  if (typeof value !== "string" || !/^[a-z](?:[a-z0-9]|-(?=[a-z0-9])){0,63}$/.test(value) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(value)) {
    throw new Error(`Invalid ${label}: expected a lowercase slug (not a Windows device name)`);
  }
}

async function copyTree(source, target) {
  const stat = await fs.lstat(source);
  if (stat.isSymbolicLink()) throw new Error(`Symbolic links are not allowed: ${source}`);
  if (stat.isDirectory()) {
    await fs.mkdir(target, { recursive: true });
    for (const entry of await fs.readdir(source)) {
      if (!excluded.test(entry)) await copyTree(path.join(source, entry), path.join(target, entry));
    }
  } else if (stat.isFile()) {
    await fs.copyFile(source, target);
  } else throw new Error(`Unsupported source entry: ${source}`);
}

async function replaceMarker(file, marker, value) {
  const text = await fs.readFile(file, "utf8");
  if (!text.includes(marker)) throw new Error(`Missing marker in ${file}`);
  await fs.writeFile(file, text.replaceAll(marker, value));
}

export async function createProject({ name, designSystem = "nasr", starterRoot = path.join(root, "templates/next-app"), designSystemsRoot = path.join(root, "Design_System"), outputRoot = path.join(root, "generated") }) {
  slug(name, "name");
  slug(designSystem, "design system");
  const source = path.join(designSystemsRoot, designSystem);
  let stat;
  try { stat = await fs.lstat(source); } catch (error) { if (error.code === "ENOENT") throw new Error(`Unknown design system: ${designSystem}`); throw error; }
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error(`Design system must be a real directory: ${designSystem}`);
  const realRoot = await fs.realpath(designSystemsRoot);
  if (path.dirname(await fs.realpath(source)) !== realRoot) throw new Error("Design system must be a direct child");
  const css = path.join(source, "styles", "index.css");
  try {
    const stylesStat = await fs.lstat(path.join(source, "styles"));
    if (!stylesStat.isDirectory() || stylesStat.isSymbolicLink()) throw new Error();
    const cssStat = await fs.lstat(css);
    if (!cssStat.isFile() || cssStat.isSymbolicLink() || !(await fs.realpath(css)).startsWith((await fs.realpath(source)) + path.sep)) throw new Error();
  } catch { throw new Error(`Incompatible design system: ${designSystem} (missing styles/index.css)`); }
  await fs.mkdir(outputRoot, { recursive: true });
  const outputStat = await fs.lstat(outputRoot);
  if (!outputStat.isDirectory() || outputStat.isSymbolicLink()) throw new Error("Output root must be a real directory");
  const stage = await fs.mkdtemp(path.join(outputRoot, ".stage-"));
  const destination = path.join(outputRoot, name);
  let claimed = false;
  try {
    for (const entry of starterFiles) await copyTree(path.join(starterRoot, entry), path.join(stage, entry));
    if (designSystem === "nasr") {
      await copyTree(path.join(root, "templates/nasr-demo/src"), path.join(stage, "src"));
    }
    await copyTree(source, path.join(stage, "src/design-system"));
    for (const file of ["package.json", "package-lock.json"]) {
      const target = path.join(stage, file);
      const manifest = JSON.parse(await fs.readFile(target, "utf8"));
      manifest.name = name;
      if (file === "package-lock.json") {
        if (!manifest.packages?.[""]) throw new Error("Invalid lockfile root package");
        manifest.packages[""].name = name;
      }
      await fs.writeFile(target, JSON.stringify(manifest, null, 2) + "\n");
    }
    await replaceMarker(path.join(stage, "README.md"), "__PROJECT_NAME__", name);
    if (designSystem === "nasr") {
      await fs.writeFile(path.join(stage, "src/app/identity.json"), JSON.stringify({displayName: name}));
    } else await replaceMarker(path.join(stage, "src/app/page.tsx"), "__PROJECT_NAME__", name);
    await replaceMarker(path.join(stage, "src/app/layout.tsx"), "__PROJECT_NAME__", name);
    const layout = path.join(stage, "src/app/layout.tsx");
    await replaceMarker(layout, 'import "./globals.css";', 'import "./globals.css";\nimport "@/design-system/styles/index.css";');
    await fs.mkdir(destination);
    claimed = true;
    for (const entry of await fs.readdir(stage)) await fs.rename(path.join(stage, entry), path.join(destination, entry));
    return destination;
  } catch (error) {
    if (claimed) await fs.rm(destination, { recursive: true, force: true });
    throw error;
  } finally { await fs.rm(stage, { recursive: true, force: true }); }
}
