"use client";

import { useEffect, useRef, useState } from "react";
import { cssVar, GLYPH_RAMP } from "@/lib/dither";

/** The name set in typed characters: rendered once in the loader face, sampled into monospace glyphs. */
export function GlyphName({ text }: { text: string }) {
  const [art, setArt] = useState("");
  const pre = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const build = () => {
      const w = pre.current?.parentElement?.clientWidth ?? 800;
      const cols = Math.max(40, Math.min(180, Math.floor(w / 7.2)));
      const rows = Math.round(cols * 0.17);
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rows;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, cols, rows);
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      // glyph cells are ~2× taller than wide, so draw squashed vertically
      ctx.save();
      ctx.scale(1, 0.5);
      let size = rows * 2 * 0.95;
      ctx.font = `900 ${size}px ${cssVar("--font-loader")}, sans-serif`;
      while (ctx.measureText(text).width > cols * 0.98 && size > 4) {
        size -= 1;
        ctx.font = `900 ${size}px ${cssVar("--font-loader")}, sans-serif`;
      }
      ctx.fillText(text, cols / 2, rows);
      ctx.restore();
      const d = ctx.getImageData(0, 0, cols, rows).data;
      let s = "";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const l = d[(y * cols + x) * 4] / 255;
          s += GLYPH_RAMP[Math.min(GLYPH_RAMP.length - 1, Math.floor(l * GLYPH_RAMP.length))];
        }
        s += "\n";
      }
      setArt(s);
    };
    document.fonts?.ready.then(build);
    const ro = new ResizeObserver(build);
    if (pre.current?.parentElement) ro.observe(pre.current.parentElement);
    return () => ro.disconnect();
  }, [text]);

  return (
    <pre ref={pre} aria-hidden className="overflow-hidden font-[family-name:var(--font-mono)] text-[12px] leading-[12px] text-[var(--text-faint)] select-none">
      {art}
    </pre>
  );
}
