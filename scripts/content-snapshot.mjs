// Content snapshot for the redesign: visible text, links and images per route + the data file.
// Usage: node scripts/content-snapshot.mjs [outfile] (dev server on :3000)
import { writeFileSync, readFileSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3000";
const out = process.argv[2] ?? "redesign-content-snapshot.md";
const { portfolio } = await import(new URL("../content/portfolio.ts", import.meta.url));

const routes = ["/", ...portfolio.projects.map((p) => `/projects/${p.slug}`), "/this-route-does-not-exist"];
const decode = (s) =>
  s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

function extract(html) {
  const body = html.replace(/<head[\s\S]*?<\/head>/i, "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<template[\s\S]*?<\/template>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  const links = [...body.matchAll(/<a\b[^>]*\bhref="([^"]*)"/gi)].map((m) => decode(m[1]));
  const imgs = [...body.matchAll(/<img\b[^>]*\bsrc="([^"]*)"/gi)].map((m) => decode(m[1]));
  const labels = [...body.matchAll(/\baria-label="([^"]*)"/gi)].map((m) => decode(m[1]));
  // every text run between tags = one line (layout-independent)
  const text = body.split(/<[^>]+>/).map((t) => decode(t).replace(/\s+/g, " ").trim()).filter(Boolean);
  return { text, links, imgs, labels };
}

let md = `# Redesign content snapshot\n\nGenerated ${new Date().toISOString()} from ${BASE}. Source of truth for the Hallmark redesign: every text run, link, image and aria-label per route, then the full data file.\n`;
const json = {};
for (const r of routes) {
  const res = await fetch(BASE + r);
  const { text, links, imgs, labels } = extract(await res.text());
  json[r] = { status: res.status, text, links, imgs, labels };
  md += `\n## Route \`${r}\` (HTTP ${res.status})\n\n### Text runs (${text.length})\n\n${text.map((t) => `- ${t}`).join("\n")}\n\n### Links (${links.length})\n\n${links.map((l) => `- ${l}`).join("\n")}\n\n### Images (${imgs.length})\n\n${imgs.map((l) => `- ${l}`).join("\n") || "- (none)"}\n\n### Aria labels (${labels.length})\n\n${labels.map((l) => `- ${l}`).join("\n")}\n`;
}
const term = readFileSync(new URL("../components/Terminal.tsx", import.meta.url), "utf8");
const termStrings = [...term.matchAll(/text: [`"]([^`"]+)[`"]/g)].map((m) => m[1]);
md += `\n## Terminal (Ctrl+K) strings\n\n${termStrings.map((t) => `- ${t}`).join("\n")}\n`;
md += `\n## Data file: content/portfolio.ts\n\n\`\`\`json\n${JSON.stringify(portfolio, null, 2)}\n\`\`\`\n`;
writeFileSync(out, md);
writeFileSync(out.replace(/\.md$/, ".json"), JSON.stringify({ routes: json, terminal: termStrings, data: portfolio }, null, 2));
console.log(`wrote ${out}`, Object.fromEntries(Object.entries(json).map(([k, v]) => [k, v.text.length])));
