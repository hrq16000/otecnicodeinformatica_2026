/** Static registry inventory: recognize compound wave identifiers and ensure
 * declarations are actually referenced by the approval map. No runtime imports. */
export function readEditorialRegistrySource(source) {
  const first = source.match(/FIRST_WAVE_SLUGS\s*=\s*\[([\s\S]*?)\]/);
  const waveBlocks = [
    ...source.matchAll(
      /\bconst\s+(WAVE_[A-Z0-9_]+):\s*EditorialApproval\[\]\s*=\s*\[([\s\S]*?)\n\];/g,
    ),
  ];
  const map =
    source.match(
      /APPROVED_EDITORIAL_CONTENT\s*=\s*new Map[^\n]*\(\[([\s\S]*?)\n\]\);/,
    )?.[1] ?? "";
  const refs = [
    ...map.matchAll(/\.\.\.(WAVE_[A-Z0-9_]+|FIRST_WAVE_SLUGS)\.map\(/g),
  ].map((match) => match[1]);
  const names = waveBlocks.map((block) => block[1]);
  if (first) names.push("FIRST_WAVE_SLUGS");
  const declared = [
    ...(first
      ? [...first[1].matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1])
      : []),
    ...waveBlocks.flatMap((block) =>
      [...block[2].matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map(
        (match) => match[1],
      ),
    ),
  ];
  return {
    registered: [...new Set(declared)],
    unused: names.filter((name) => !refs.includes(name)),
    undeclared: refs.filter((name) => !names.includes(name)),
    duplicateWaves: names.filter((name, i) => names.indexOf(name) !== i),
    mapFound: Boolean(map),
  };
}
