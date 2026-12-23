import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { portfolio } from "@/content/portfolio";
import { plain } from "@/lib/text";
import { palette as P } from "@/lib/palette";

export const alt = `${portfolio.meta.name}: AI/ML engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const { meta } = portfolio;
  const dir = join(process.cwd(), "app/_fonts");
  const [display, pixel] = await Promise.all([readFile(join(dir, "redaction-og.ttf")), readFile(join(dir, "redaction-50-og.woff"))]);
  const dots = Array.from({ length: 22 * 12 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: P.charcoal900, color: P.grey50, padding: 64, position: "relative" }}>
        <div style={{ position: "absolute", right: 40, top: 40, display: "flex", flexWrap: "wrap", width: 330, gap: 6, opacity: 0.5 }}>
          {dots.map((i) => (
            <div key={i} style={{ width: 9, height: 9, borderRadius: 9, background: (i * 7919) % 5 < 2 ? P.grey50 : P.charcoal700 }} />
          ))}
        </div>
        <div style={{ display: "flex", fontFamily: "Display", fontSize: 30, color: P.grey400 }}>{plain(meta.label)}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Display", fontSize: 112, lineHeight: 0.95, letterSpacing: -4, display: "flex", flexWrap: "wrap", maxWidth: 900 }}>
            {meta.headline.map((p, i) => (
              <span key={i} style={{ color: P.grey50, whiteSpace: "pre" }}>
                {p.text}
              </span>
            ))}
          </div>
          <div style={{ fontFamily: "Pixel", fontSize: 52, marginTop: 36, color: P.grey50 }}>{meta.name}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Display", data: display, style: "normal" },
        { name: "Pixel", data: pixel, style: "normal" },
      ],
    }
  );
}
