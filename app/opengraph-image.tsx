import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { portfolio } from "@/content/portfolio";
import { plain } from "@/lib/text";

export const alt = `${portfolio.meta.name} — AI/ML engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const { meta } = portfolio;
  const fs = join(process.cwd(), "node_modules/@fontsource");
  const [serif, serifItalic, mono] = await Promise.all([
    readFile(join(fs, "instrument-serif/files/instrument-serif-latin-400-normal.woff")),
    readFile(join(fs, "instrument-serif/files/instrument-serif-latin-400-italic.woff")),
    readFile(join(fs, "departure-mono/files/departure-mono-latin-400-normal.woff")),
  ]);
  const dots = Array.from({ length: 22 * 12 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1c1b", color: "#f2f0eb", padding: 64, position: "relative" }}>
        <div style={{ position: "absolute", right: 40, top: 40, display: "flex", flexWrap: "wrap", width: 330, gap: 6, opacity: 0.5 }}>
          {dots.map((i) => (
            <div key={i} style={{ width: 9, height: 9, borderRadius: 9, background: (i * 7919) % 5 < 2 ? "#f2f0eb" : "#333331" }} />
          ))}
        </div>
        <div style={{ display: "flex", fontFamily: "Mono", fontSize: 22, letterSpacing: 3, color: "#8a8883" }}>■ {plain(meta.label).toUpperCase()}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Serif", fontSize: 104, lineHeight: 0.95, display: "flex", flexWrap: "wrap", maxWidth: 900 }}>
            {meta.headline.map((p, i) => (
              <span key={i} style={{ color: p.strong ? "#f2f0eb" : "#8a8883", fontStyle: p.italic ? "italic" : "normal", whiteSpace: "pre" }}>
                {p.text}
              </span>
            ))}
          </div>
          <div style={{ fontFamily: "Mono", fontSize: 26, marginTop: 36, color: "#f2f0eb", letterSpacing: 4 }}>{meta.name.toUpperCase()}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Serif", data: serif, style: "normal" },
        { name: "Serif", data: serifItalic, style: "italic" },
        { name: "Mono", data: mono, style: "normal" },
      ],
    }
  );
}
