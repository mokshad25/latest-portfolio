import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { portfolio } from "@/content/portfolio";
import { burst } from "@/content/traces/tremor-burst";

const { meta } = portfolio;
export const alt = `${meta.name}. ${meta.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// read once at load, which lets the image be built ahead instead of per request
const font = readFileSync(join(process.cwd(), "app/_og/archivo-700.woff"));

export default function OG() {
  const d = burst.errors.map((e, i) => `${i ? "L" : "M"}${((i / 899) * 1200).toFixed(1)} ${(240 - (burst.lines[i] ? e / burst.lines[i] : 0) * 210).toFixed(1)}`).join("");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#eef2f0", color: "#101615", fontFamily: "Archivo", paddingTop: 60 }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "0 64px" }}>
          <div style={{ fontSize: 34 }}>{meta.name}</div>
          <div style={{ fontSize: 88, lineHeight: 1, letterSpacing: -4, marginTop: 24, maxWidth: 960 }}>{meta.headline}</div>
        </div>
        <svg width="1200" height="250" viewBox="0 0 1200 250">
          <path d={d} fill="none" stroke="#c9241a" strokeWidth="2.5" />
        </svg>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: font, style: "normal", weight: 700 }] }
  );
}
