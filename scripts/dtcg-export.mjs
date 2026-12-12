// Export resolved catalog values in the Design Tokens Community Group format.
export function exportTokens(tokens, resolve) {
  const result = { $schema: "https://design-tokens.github.io/community-group/format/", tokens: {} };
  const dimension = value => {
    const match = String(value).trim().match(/^(-?\d+(?:\.\d+)?)(px|rem)$/);
    if (!match) throw new Error(`Unsupported token dimension: ${value}`);
    return { value: Number(match[1]), unit: match[2] };
  };
  const color = value => {
    let s = String(value).trim();
    const mix = s.match(/^color-mix\(in srgb,\s*(#[\da-f]{6})\s+([\d.]+)%,\s*transparent\)$/i);
    if (mix && (Number(mix[2]) < 0 || Number(mix[2]) > 100)) throw new Error(`Invalid color mix percentage: ${value}`);
    if (mix) s = mix[1];
    const m = s.match(/^#([\da-f]{6})([\da-f]{2})?$/i);
    if (!m) throw new Error(`Unsupported token color: ${value}`);
    const rgb = m[1].match(/../g).map(x => parseInt(x, 16) / 255);
    return { colorSpace: "srgb", components: rgb, alpha: mix ? Number(mix[2]) / 100 : m[2] ? parseInt(m[2], 16) / 255 : 1, hex: s.slice(0, 7) };
  };
  const add = (group, name, type, value) => {
    result.tokens[group] ??= {};
    result.tokens[group][name.replace(/^--ds-/, "")] = { $type: type, $value: value, $description: `Resolved catalog token ${name}` };
  };
  for (const name of tokens.keys()) {
    if (name.startsWith("--ds-color-")) add("color", name, "color", color(resolve(name)));
    else if (/^--ds-(spacing|radius)-/.test(name)) add(name.includes("spacing") ? "spacing" : "radius", name, "dimension", dimension(resolve(name)));
    else if (name.startsWith("--ds-type-") && tokens.has(`${name}-size`)) {
      const family = resolve("--ds-font-family-sans").split(",").map(x => x.trim().replace(/^"|"$/g, ""));
      const weight = Number(resolve(`${name}-weight`));
      const lineHeight = Number(resolve(`${name}-line-height`));
      if (!Number.isFinite(weight) || weight < 1 || weight > 1000 || !Number.isFinite(lineHeight) || lineHeight <= 0 || family.some(x => !x)) throw new Error(`Invalid typography: ${name}`);
      add("typography", name, "typography", { fontFamily: family, fontSize: dimension(resolve(`${name}-size`)), fontWeight: weight, lineHeight });
    } else if (name.startsWith("--ds-elevation-") && resolve(name) === "none") {
      add("shadow", name, "shadow", { offsetX: dimension("0px"), offsetY: dimension("0px"), blur: dimension("0px"), spread: dimension("0px"), color: color("#00000000") });
    } else if (name.startsWith("--ds-elevation-")) {
      const value = resolve(name).trim();
      const m = value.match(/^(0|-?[\d.]+(?:px|rem))\s+(0|-?[\d.]+(?:px|rem))\s+(0|[\d.]+(?:px|rem))\s+(.+)$/);
      if (!m) throw new Error(`Unsupported shadow: ${name}: ${value}`);
      const dim = x => dimension(x === "0" ? "0px" : x);
      add("shadow", name, "shadow", { offsetX: dim(m[1]), offsetY: dim(m[2]), blur: dim(m[3]), spread: dim("0px"), color: color(m[4]) });
    }
  }
  for (const group of ["color", "typography", "spacing", "radius", "shadow"]) if (!Object.keys(result.tokens[group] ?? {}).length) throw new Error(`Missing token group: ${group}`);
  return result;
}
