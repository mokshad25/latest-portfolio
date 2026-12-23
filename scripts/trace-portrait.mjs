// Redraws public/about/portrait.jpg as horizontal pen lines: the brighter the skin, the thicker the line.
// Usage: node scripts/trace-portrait.mjs
import sharp from "sharp";

const COLS = 420, ROWS = 178, W = 1200, H = 1500;
const data = await sharp("public/about/portrait.jpg")
  .extract({ left: 110, top: 60, width: 660, height: 825 })
  .greyscale()
  .clahe({ width: 165, height: 165, maxSlope: 2 })
  .normalise()
  .resize(COLS, ROWS, { fit: "fill" })
  .raw()
  .toBuffer();

const pitch = H / ROWS;
let d = "";
for (let r = 0; r < ROWS; r++) {
  const top = [], bottom = [];
  for (let c = 0; c < COLS; c++) {
    const v = Math.pow(Math.max(0, (data[r * COLS + c] / 255 - 0.13) / 0.87), 1.12);
    const y = (r + 0.5) * pitch - v * pitch * 0.5; // bright areas lift the line, like a pen under load
    const t = 0.35 + v * pitch * 0.46;
    const x = ((c / (COLS - 1)) * W).toFixed(1);
    top.push(`${x} ${(y - t).toFixed(2)}`);
    bottom.unshift(`${x} ${(y + t).toFixed(2)}`);
  }
  d += `M${top.join("L")}L${bottom.join("L")}Z`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#101615"/><path d="${d}" fill="#eef2f0"/></svg>`;
await sharp(Buffer.from(svg)).resize(960).webp({ quality: 78 }).toFile("public/about/portrait-trace.webp");
console.log("wrote public/about/portrait-trace.webp");
