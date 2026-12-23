/** Current value of a CSS custom property on <html> (browser only). */
export const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
