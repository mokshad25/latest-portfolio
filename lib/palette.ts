/**
 * The monochrome primitives as JS constants, for the few places CSS variables can't reach
 * (the OG image renderer and the <meta name="theme-color"> values). Keep in sync with app/tokens.css.
 */
export const palette = {
  white: "#ffffff",
  grey50: "#f6f6f6",
  grey300: "#c8c8c8",
  grey400: "#a0a0a0",
  charcoal700: "#2b2b2b",
  charcoal900: "#181818",
  void: "#000000",
} as const;
