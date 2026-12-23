/** Colour helpers shared by the ASCII layers (hero canvas and swarm). */

export const hex = (s: string) => {
  const m = s.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const v = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
};

/** Halfway between two hex colours (falls back to the first). */
export const mix = (a: string, b: string) => {
  const x = hex(a), y = hex(b);
  if (!x || !y) return a;
  return `rgb(${x.map((v, i) => Math.round((v + y[i]) / 2)).join(",")})`;
};

/**
 * Three glyph shades, faint to dense. Dark: the given greys. Light: --text-muted, a step between, --text,
 * so the characters show on the light ground.
 */
export const glyphColors = (root: HTMLElement, dark: string[]) => {
  if (root.dataset.theme !== "light") return dark;
  const cs = getComputedStyle(root);
  const t = cs.getPropertyValue("--text").trim() || "#181818";
  const m = cs.getPropertyValue("--text-muted").trim() || "#3a3a3a";
  return [m, mix(t, m), t];
};
