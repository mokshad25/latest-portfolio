// Generates colourful placeholder "screens" for each project (public/media/*.svg)
// and a one-page placeholder resume PDF. Replace with real media later.
import { writeFileSync, mkdirSync } from "node:fs";

const projects = [
  ["ai-detector", "#7c5cff", "#ff6b9a", "bars"],
  ["driver-mirror-ai", "#00c2a8", "#ffd166", "face"],
  ["focuslens", "#3a86ff", "#ff9f1c", "donut"],
  ["stockguard", "#2ec4b6", "#e71d36", "flow"],
  ["tremor", "#ff595e", "#8ac926", "wave"],
  ["ai-study-planner", "#ffbe0b", "#3a86ff", "grid"],
  ["fakeshield", "#06d6a0", "#ef476f", "stars"],
  ["securecorp-dashboard", "#4361ee", "#f72585", "locks"],
  ["job-platform", "#0077b6", "#90e0ef", "cards"],
  ["club-blog", "#fb5607", "#ffbe0b", "lines"],
  ["netarchitect", "#8338ec", "#3a86ff", "nodes"],
];

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function art(kind, a, b) {
  const W = 1200, H = 750;
  let s = "";
  switch (kind) {
    case "bars":
      for (let i = 0; i < 14; i++) { const h = 120 + rnd() * 380; s += `<rect x="${140 + i * 66}" y="${620 - h}" width="44" height="${h}" rx="6" fill="${i % 3 ? a : b}" opacity="${0.55 + rnd() * 0.45}"/>`; }
      s += `<text x="140" y="140" font-size="64" font-family="Georgia" fill="#fff">87.4% AI</text>`;
      break;
    case "face":
      s += `<ellipse cx="600" cy="380" rx="220" ry="280" fill="none" stroke="${a}" stroke-width="10"/>`;
      for (const x of [510, 690]) s += `<ellipse cx="${x}" cy="320" rx="60" ry="26" fill="${b}"/><circle cx="${x}" cy="320" r="16" fill="#111"/>`;
      s += `<rect x="520" y="480" width="160" height="40" rx="20" fill="${a}"/>`;
      for (let i = 0; i < 60; i++) { const t = (i / 60) * Math.PI * 2; s += `<circle cx="${600 + Math.cos(t) * 230}" cy="${380 + Math.sin(t) * 290}" r="5" fill="${b}"/>`; }
      break;
    case "donut":
      s += `<circle cx="420" cy="375" r="210" fill="none" stroke="${a}" stroke-width="90" stroke-dasharray="900 420"/><circle cx="420" cy="375" r="210" fill="none" stroke="${b}" stroke-width="90" stroke-dasharray="300 1020" stroke-dashoffset="-900"/>`;
      for (let i = 0; i < 6; i++) s += `<rect x="760" y="${180 + i * 70}" width="${180 + rnd() * 200}" height="34" rx="8" fill="${i % 2 ? a : b}"/>`;
      break;
    case "flow":
      for (let i = 0; i < 4; i++) s += `<rect x="${110 + i * 260}" y="300" width="200" height="140" rx="20" fill="${i === 2 ? b : a}"/>${i < 3 ? `<path d="M${310 + i * 260} 370 h60" stroke="#fff" stroke-width="8"/>` : ""}`;
      s += `<text x="110" y="200" font-size="56" font-family="Georgia" fill="#fff">approve → reorder</text>`;
      break;
    case "wave": {
      let d = "M0 400"; for (let x = 0; x <= W; x += 20) d += ` L${x} ${400 + Math.sin(x / 40) * 40 + (x > 700 && x < 780 ? -260 : 0) * rnd()}`;
      s += `<path d="${d}" fill="none" stroke="${a}" stroke-width="8"/><circle cx="740" cy="200" r="40" fill="${b}"/>`;
      break; }
    case "grid":
      for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) s += `<rect x="${120 + c * 140}" y="${130 + r * 110}" width="120" height="90" rx="10" fill="${rnd() > 0.6 ? a : rnd() > 0.5 ? b : "#2a2a2a"}"/>`;
      break;
    case "stars":
      for (let r = 0; r < 4; r++) { s += `<rect x="200" y="${140 + r * 130}" width="800" height="100" rx="16" fill="#262626"/>`; for (let k = 0; k < 5; k++) s += `<circle cx="${260 + k * 50}" cy="${190 + r * 130}" r="16" fill="${k < 4 - (r % 3) ? b : "#555"}"/>`; s += `<rect x="560" y="${172 + r * 130}" width="${120 + rnd() * 300}" height="36" rx="8" fill="${r === 1 ? b : a}"/>`; }
      break;
    case "locks":
      ["Public", "Internal", "Secret", "Top Secret"].forEach((t, i) => { s += `<rect x="${130 + i * 250}" y="240" width="200" height="270" rx="22" fill="${[a, "#3b3b98", b, "#b5179e"][i]}"/><text x="${150 + i * 250}" y="560" font-size="30" font-family="Georgia" fill="#fff">${t}</text>`; });
      break;
    case "cards":
      for (let i = 0; i < 3; i++) s += `<rect x="${130 + i * 330}" y="160" width="290" height="440" rx="24" fill="#1f2a36"/><circle cx="${275 + i * 330}" cy="260" r="56" fill="${i === 1 ? b : a}"/><rect x="${170 + i * 330}" y="360" width="210" height="24" rx="8" fill="${a}"/><rect x="${170 + i * 330}" y="410" width="150" height="20" rx="8" fill="${b}"/>`;
      break;
    case "lines":
      for (let i = 0; i < 9; i++) s += `<rect x="160" y="${120 + i * 58}" width="${300 + rnd() * 600}" height="28" rx="8" fill="${i % 4 === 0 ? b : a}" opacity="${i % 4 === 0 ? 1 : 0.7}"/>`;
      break;
    case "nodes": {
      const pts = Array.from({ length: 12 }, () => [150 + rnd() * 900, 120 + rnd() * 500]);
      pts.forEach((p, i) => pts.slice(i + 1, i + 3).forEach((q) => (s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${a}" stroke-width="5"/>`)));
      pts.forEach((p, i) => (s += `<circle cx="${p[0]}" cy="${p[1]}" r="${22 + (i % 3) * 8}" fill="${i % 2 ? b : a}"/>`));
      break; }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><radialGradient id="g" cx="30%" cy="20%" r="90%"><stop offset="0" stop-color="${a}" stop-opacity=".35"/><stop offset="1" stop-color="#141414"/></radialGradient></defs><rect width="${W}" height="${H}" fill="#141414"/><rect width="${W}" height="${H}" fill="url(#g)"/>${s}<text x="40" y="${H - 30}" font-size="22" font-family="monospace" fill="#ffffff" opacity=".5">PLACEHOLDER — replace with real screenshot</text></svg>`;
}

mkdirSync("public/media", { recursive: true });
for (const [slug, a, b, kind] of projects) writeFileSync(`public/media/${slug}.svg`, art(kind, a, b));

// Portrait placeholder: a soft head-and-shoulders silhouette (greyscale) for the dither renderer.
writeFileSync(
  "public/media/portrait-placeholder.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750"><defs><radialGradient id="h" cx="45%" cy="35%" r="60%"><stop offset="0" stop-color="#e8e6e1"/><stop offset=".6" stop-color="#9a9893"/><stop offset="1" stop-color="#3a3a38"/></radialGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8883"/><stop offset="1" stop-color="#262625"/></linearGradient></defs><rect width="600" height="750" fill="#1c1c1b" fill-opacity="0"/><path d="M60 750 C80 560 190 500 300 500 C410 500 520 560 540 750 Z" fill="url(#b)"/><rect x="255" y="400" width="90" height="120" rx="30" fill="#6b6965"/><ellipse cx="300" cy="300" rx="135" ry="165" fill="url(#h)"/><path d="M165 270 C170 150 250 120 310 125 C390 130 440 190 432 280 C420 210 370 185 300 190 C230 195 190 220 165 270Z" fill="#2a2a29"/></svg>`
);

// Minimal valid one-page PDF placeholder.
const text = "Resume placeholder - replace public/resume-placeholder.pdf and meta.resumeUrl";
const stream = `BT /F1 18 Tf 60 760 Td (${text}) Tj ET`;
const objs = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
  `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
];
let pdf = "%PDF-1.4\n";
const offsets = [];
objs.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
const xref = pdf.length;
pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
writeFileSync("public/resume-placeholder.pdf", pdf);
console.log("placeholders written");
