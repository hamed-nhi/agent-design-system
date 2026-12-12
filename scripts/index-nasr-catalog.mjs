import { strict as assert } from "node:assert";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const nasr = path.join(root, "Design_System", "nasr");
const require = createRequire(import.meta.url);
const ts = require("typescript");
const postcss = require("postcss");
const relative = (file) => path.relative(nasr, file).split(path.sep).join("/");
const read = (file) => readFileSync(file, "utf8");
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const sorted = (values) => [...new Set(values)].sort(compare);

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => compare(a.name, b.name))
    .flatMap((entry) => {
      const file = path.join(directory, entry.name);
      return entry.isDirectory() ? filesIn(file) : [file];
    });
}

const files = filesIn(nasr);
const entry = path.join(nasr, "index.ts");
const program = ts.createProgram(files.filter((file) => /\.tsx?$/.test(file)), {
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
  paths: {
    "@/design-system/*": [nasr + "/*"],
    react: [path.dirname(require.resolve("@types/react/package.json"))],
    "react-dom": [path.dirname(require.resolve("@types/react-dom/package.json"))],
    "jalaali-js": [path.dirname(require.resolve("jalaali-js/package.json"))],
  },
});
const checker = program.getTypeChecker();
const api = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)));
const resolve = (symbol) => symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
const imports = (source) => source.statements
  .filter((node) => ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
  .map((node) => node.moduleSpecifier?.text).filter(Boolean);

const types = [];
const exports = [];
const components = [];
for (const exported of api.sort((a, b) => compare(a.name, b.name))) {
  const symbol = resolve(exported);
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  assert(declaration, `Unresolved public export: ${exported.name}`);
  const source = declaration.getSourceFile();
  const file = relative(source.fileName);
  if (ts.isTypeAliasDeclaration(declaration) || ts.isInterfaceDeclaration(declaration)) {
    types.push({ name: exported.name, file, definition: declaration.getText() });
    continue;
  }
  exports.push({ name: exported.name, file });
  if (!file.endsWith(".tsx") || !/^[A-Z]/.test(exported.name)) continue;
  const signature = checker.getTypeOfSymbolAtLocation(symbol, declaration).getCallSignatures()[0];
  assert(signature, `Expected a callable component: ${exported.name}`);
  const parameter = signature.getParameters()[0];
  const props = parameter && checker.getTypeOfSymbolAtLocation(parameter, declaration);
  const propsType = props ? checker.typeToString(props, declaration, ts.TypeFormatFlags.NoTruncation) : null;
  assert(propsType !== "any", `Unresolved props for ${exported.name}`);
  const fields = props?.getProperties() ?? [];
  const variants = {};
  for (const field of fields) {
    const type = checker.getTypeOfSymbolAtLocation(field, declaration);
    const choices = type.isUnion()
      ? type.types.filter((value) => !(value.flags & ts.TypeFlags.Undefined))
      : [type];
    const localField = field.declarations?.some((node) => relative(node.getSourceFile().fileName).startsWith("components/"));
    if (localField && choices.length && choices.every((value) => value.isStringLiteral())) {
      variants[field.name] = sorted(choices.map((value) => value.value));
    }
  }
  const cssModules = imports(source).filter((value) => value.endsWith(".module.css"))
    .map((value) => relative(path.resolve(path.dirname(source.fileName), value)));
  for (const cssModule of cssModules) assert(files.includes(path.join(nasr, cssModule)), cssModule);
  components.push({
    name: exported.name, file, importPath: "@/design-system", propsType,
    requiredProps: sorted(fields.filter((field) => !(field.flags & ts.SymbolFlags.Optional)).map((field) => field.name)),
    optionalProps: sorted(fields.filter((field) => field.flags & ts.SymbolFlags.Optional).map((field) => field.name)),
    variants, cssModules: sorted(cssModules),
    clientBoundary: source.statements.some((node) => ts.isExpressionStatement(node) &&
      ts.isStringLiteral(node.expression) && node.expression.text === "use client"),
  });
}

const parsedCss = new Map(files.filter((file) => file.endsWith(".css"))
  .map((file) => [file, postcss.parse(read(file), { from: file })]));
const globalStyles = new Set();
function visitStylesheet(file) {
  if (globalStyles.has(file)) return;
  const css = parsedCss.get(file);
  assert(css, `Unresolved stylesheet: ${relative(file)}`);
  globalStyles.add(file);
  css.walkAtRules("import", ({ params }) => {
    const target = params.match(/^(?:url\(\s*)?["']([^"']+)["']/)?.[1];
    assert(target?.startsWith("."), `Expected a local stylesheet import: ${params}`);
    visitStylesheet(path.resolve(path.dirname(file), target));
  });
}
visitStylesheet(path.join(nasr, "styles", "index.css"));

const tokens = [];
for (const [file, css] of parsedCss) {
  css.walkDecls(/^--/, (decl) => {
    const scope = [];
    for (let parent = decl.parent; parent && parent.type !== "root"; parent = parent.parent) {
      scope.unshift(parent.selector ?? `@${parent.name} ${parent.params}`.trim());
    }
    tokens.push({ name: decl.prop, value: decl.value, file: relative(file), scope, global: globalStyles.has(file) });
  });
}
const dependencies = sorted(program.getSourceFiles()
  .filter((source) => files.includes(path.normalize(source.fileName)))
  .flatMap(imports)
  .filter((value) => !value.startsWith(".") && !value.startsWith("@/"))
  .map((value) => value.split("/").slice(0, value.startsWith("@") ? 2 : 1).join("/")));
const notes = JSON.parse(read(path.join(root, "catalog", "nasr-usage-notes.json"))).rules;
assert(components.length && types.length && tokens.some((token) => token.global), "Nasr inventory is incomplete");
assert(dependencies.includes("jalaali-js"), "Nasr date-picker dependency is missing");
const catalog = { schemaVersion: 1, designSystem: "nasr", dependencies, components, types, exports, tokens, usageNotes: notes };

const globalCount = new Set(tokens.filter((token) => token.global).map((token) => token.name)).size;
const localCount = new Set(tokens.filter((token) => !token.global).map((token) => token.name)).size;
const markdown = [
  "# Nasr component catalog",
  "",
  "Generated by `node scripts/index-nasr-catalog.mjs` after installing the root dependencies with `npm ci`.",
  "",
  `${components.length} components · ${types.length} exported type definitions · ${globalCount} global token names · ${localCount} local custom property names.`,
  "",
  "Use `nasr-catalog.json` for full definitions, CSS paths, and token values.",
  "",
  "## Usage",
  "",
  ...notes.map(({ subject, guidance }) => `- **${subject}** — ${guidance}`),
  "",
  "## Components",
  "",
  "| Component | Props | Required props | String variants |",
  "| --- | --- | --- | --- |",
  ...components.map(({ name, propsType, requiredProps, variants }) => {
    const props = propsType ? propsType.replaceAll("|", "\\|") : "—";
    const choices = Object.entries(variants).map(([field, values]) => `${field}: ${values.join(", ")}`).join("; ");
    return `| ${name} | ${props} | ${requiredProps.join(", ") || "—"} | ${choices || "—"} |`;
  }),
  "",
].join("\n");

writeFileSync(path.join(root, "catalog", "nasr-catalog.json"), JSON.stringify(catalog, null, 2) + "\n");
writeFileSync(path.join(root, "catalog", "nasr-catalog.md"), markdown);
console.log(`Indexed ${components.length} components, ${types.length} types, and ${tokens.length} CSS declarations.`);
