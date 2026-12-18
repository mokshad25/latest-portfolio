import type { DitherStyle } from "@/content/types";

/**
 * 1-bit dither renderers (CPU, Canvas2D). Each image is processed once per style,
 * so many cards can share the technique without one WebGL context per card.
 */

const BAYER8 = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54,
  22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29,
  53, 21,
].map((v) => (v + 0.5) / 64);

export const GLYPH_RAMP = " .:-=+*#%@";

export interface DitherOptions {
  style: DitherStyle;
  cell?: number; // px per dot
  contrast?: number; // 1 = neutral
  ink: string; // dot colour
  paper?: string; // background (undefined = transparent)
}

/** Load an image (same-origin) */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

/** Sample source luminance into a grid (0 = dark, 1 = bright) */
function sample(src: CanvasImageSource, w: number, h: number, cols: number, rows: number, contrast: number, fit: "cover" | "contain") {
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const sw = (src as HTMLImageElement).naturalWidth || (src as HTMLCanvasElement).width;
  const sh = (src as HTMLImageElement).naturalHeight || (src as HTMLCanvasElement).height;
  const scale = fit === "cover" ? Math.max(cols / sw, rows / sh) : Math.min(cols / sw, rows / sh);
  const dw = sw * scale, dh = sh * scale;
  ctx.drawImage(src, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
  const d = ctx.getImageData(0, 0, cols, rows).data;
  const lum = new Float32Array(cols * rows);
  const alpha = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3] / 255;
    let l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    l = (l - 0.5) * contrast + 0.5;
    lum[i] = Math.min(1, Math.max(0, l));
    alpha[i] = a;
  }
  void w; void h;
  return { lum, alpha };
}

/** Render `src` dithered into `canvas` (sized to its CSS box × dpr). */
export function ditherTo(canvas: HTMLCanvasElement, src: CanvasImageSource, opts: DitherOptions, fit: "cover" | "contain" = "cover") {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const W = Math.max(1, Math.round(rect.width * dpr));
  const H = Math.max(1, Math.round(rect.height * dpr));
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const cell = Math.max(2, Math.round((opts.cell ?? 4) * dpr));
  const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
  const { lum, alpha } = sample(src, W, H, cols, rows, opts.contrast ?? 1.15, fit);
  ctx.clearRect(0, 0, W, H);
  if (opts.paper) {
    ctx.fillStyle = opts.paper;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = opts.ink;
  if (opts.style === "glyph") {
    ctx.font = `${cell * 1.25}px ${getComputedStyle(document.documentElement).getPropertyValue("--font-mono") || "monospace"}, monospace`;
    ctx.textBaseline = "top";
  }
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (alpha[i] < 0.1) continue;
      const l = lum[i];
      switch (opts.style) {
        case "ordered":
          if (l > BAYER8[(y % 8) * 8 + (x % 8)]) ctx.fillRect(x * cell, y * cell, cell * 0.8, cell * 0.8);
          break;
        case "halftone": {
          const r = Math.sqrt(l) * cell * 0.62;
          if (r > 0.3) {
            ctx.beginPath();
            ctx.arc(x * cell + cell / 2, y * cell + cell / 2, r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case "stipple":
          if (rnd() < l * l * 0.95) {
            const jx = (rnd() - 0.5) * cell * 0.6, jy = (rnd() - 0.5) * cell * 0.6;
            ctx.beginPath();
            ctx.arc(x * cell + cell / 2 + jx, y * cell + cell / 2 + jy, cell * 0.32, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        case "glyph": {
          const ch = GLYPH_RAMP[Math.min(GLYPH_RAMP.length - 1, Math.floor(l * GLYPH_RAMP.length))];
          if (ch !== " ") ctx.fillText(ch, x * cell, y * cell);
          break;
        }
      }
    }
  }
}

export function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
