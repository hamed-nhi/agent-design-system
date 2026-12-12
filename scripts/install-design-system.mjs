import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const [sourceArg, projectArg] = process.argv.slice(2);
try {
  if (!sourceArg || !projectArg || process.argv.length !== 4) throw new Error("Usage: node scripts/install-design-system.mjs <design-system-directory> <consumer-project-directory>");
  const source = path.resolve(sourceArg);
  const destination = path.resolve(projectArg, "src/design-system");
  const relative = path.relative(source, destination);
  if (!relative || (!relative.startsWith("..") && !path.isAbsolute(relative))) throw new Error("Destination must be outside source");
  await readFile(path.join(source, "styles/index.css"));
  const custom = path.join(destination, "styles/custom-overrides.css");
  const existing = await readFile(custom).catch(error => { if (error.code !== "ENOENT") throw error; });
  await mkdir(destination, { recursive: true });
  await cp(source, destination, { recursive: true, filter: file => path.resolve(file) !== path.join(source, "styles/custom-overrides.css") || existing === undefined });
  if (existing !== undefined) await writeFile(custom, existing);
  console.log(`Installed design system at ${destination}; existing custom overrides preserved.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
