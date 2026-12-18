/**
 * Shape drawing for the ASCII swarm, ported as-is from references/ascii-swarm-prototype.html.
 * Every shape draws white (alpha = coverage) into a canvas of the box's size.
 */

export const TAU = Math.PI * 2;

export const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const noise = (x: number, y: number) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
};

const seeded = (s: number) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type G = CanvasRenderingContext2D;
const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
const ln = (g: G, a: number, b: number, c: number, d: number) => {
  g.beginPath();
  g.moveTo(a, b);
  g.lineTo(c, d);
  g.stroke();
};
const dot = (g: G, x: number, y: number, r: number) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};

function words(g: G, w: number, h: number, lines: string[], sans: string) {
  g.font = `700 100px ${sans}`;
  const m = Math.max(...lines.map((l) => g.measureText(l).width));
  const s = Math.min((w * 0.98) / m * 100, (h * 0.92) / lines.length);
  g.font = `700 ${s}px ${sans}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * s * 0.98));
}

export type ShapeKind = "title" | "projects" | "more" | "contact" | "computer" | "graph" | "portrait";

/** Context the prototype read from globals: the word font and the cell height. */
export type ShapeEnv = { sans: string; CH: number };

export const SH: Record<ShapeKind, (g: G, w: number, h: number, env: ShapeEnv) => void> = {
  title(g, w, h, e) {
    words(g, w, h, ["MOKSHAD", "KANAUJIA"], e.sans);
  },
  projects(g, w, h, e) {
    words(g, w, h, ["PROJECTS"], e.sans);
  },
  more(g, w, h, e) {
    words(g, w, h, ["MORE PROJECTS"], e.sans);
  },
  contact(g, w, h, e) {
    words(g, w, h, ["CONTACT"], e.sans);
  },
  computer(g, w, h) {
    const s = Math.min(w, h * 1.15), cx = w / 2, top = (h - s * 0.86) / 2;
    const mw = s * 0.86, mh = s * 0.54, mx0 = cx - mw / 2;
    g.fillStyle = "rgba(255,255,255,.95)";
    rr(g, mx0, top, mw, mh, s * 0.03);
    g.fill();
    const sx = mx0 + s * 0.035, sy = top + s * 0.035, sw = mw - s * 0.07, sh = mh - s * 0.07;
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "rgba(0,0,0,.78)";
    g.fillRect(sx, sy, sw, sh);
    g.globalCompositeOperation = "source-over";
    const lines = [[0.06, 0.55], [0.06, 0.38], [0.12, 0.62], [0.12, 0.3], [0.06, 0.46], [0.18, 0.4], [0.06, 0.22]];
    lines.forEach((l, i) => {
      g.fillStyle = `rgba(255,255,255,${i % 3 ? 0.55 : 0.85})`;
      g.fillRect(sx + sw * l[0], sy + sh * (0.12 + i * 0.115), sw * l[1], sh * 0.055);
    });
    g.fillStyle = "rgba(255,255,255,.95)";
    g.fillRect(sx + sw * 0.06 + sw * 0.24, sy + sh * 0.12 + 6 * sh * 0.115, sw * 0.02, sh * 0.07);
    g.fillStyle = "rgba(255,255,255,.7)";
    g.fillRect(cx - s * 0.04, top + mh, s * 0.08, s * 0.1);
    g.fillStyle = "rgba(255,255,255,.85)";
    g.beginPath();
    g.moveTo(cx - s * 0.16, top + mh + s * 0.13);
    g.lineTo(cx + s * 0.16, top + mh + s * 0.13);
    g.lineTo(cx + s * 0.12, top + mh + s * 0.1);
    g.lineTo(cx - s * 0.12, top + mh + s * 0.1);
    g.fill();
    const ky = top + mh + s * 0.17, kw = s * 0.7, kh = s * 0.1;
    g.fillStyle = "rgba(255,255,255,.4)";
    g.beginPath();
    g.moveTo(cx - kw / 2 + s * 0.04, ky);
    g.lineTo(cx + kw / 2 - s * 0.04, ky);
    g.lineTo(cx + kw / 2, ky + kh);
    g.lineTo(cx - kw / 2, ky + kh);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.9)";
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 12; c++) {
        const t = (r + 0.5) / 3;
        const x0 = cx - kw / 2 + s * 0.04 * (1 - t) + s * 0.02, x1 = cx + kw / 2 - s * 0.04 * (1 - t) - s * 0.02;
        const kx = x0 + ((x1 - x0) * (c + 0.5)) / 12;
        dot(g, kx, ky + kh * t, s * 0.008);
      }
  },
  graph(g, w, h, e) {
    const R = seeded(5), m = Math.min(w, h) * 0.78, cx = w / 2, cy = h / 2;
    const hubs: [number, number, number][] = [];
    const leaves: [number, number, [number, number, number]][] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - 0.4 + R() * 0.3, d = m * (0.3 + R() * 0.08);
      hubs.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d, a]);
    }
    hubs.forEach((hb) => {
      for (let j = 0; j < 3; j++) {
        const a = hb[2] + (j - 1) * 0.6, d = m * (0.13 + R() * 0.04);
        leaves.push([hb[0] + Math.cos(a) * d, hb[1] + Math.sin(a) * d, hb]);
      }
    });
    g.lineWidth = Math.max(7, e.CH * 0.95);
    g.globalAlpha = 0.55;
    hubs.forEach((hb) => ln(g, cx, cy, hb[0], hb[1]));
    leaves.forEach((l) => ln(g, l[2][0], l[2][1], l[0], l[1]));
    g.globalAlpha = 1;
    dot(g, cx, cy, m * 0.09);
    hubs.forEach((hb) => dot(g, hb[0], hb[1], m * 0.06));
    leaves.forEach((l) => dot(g, l[0], l[1], m * 0.035));
  },
  portrait(g, w, h) {
    const s = Math.min(w, h * 0.82), cx = w / 2, top = (h - s * 1.15) / 2;
    let gr = g.createRadialGradient(cx - s * 0.12, top + s * 0.95, 10, cx, top + s * 1.1, s * 0.6);
    gr.addColorStop(0, "rgba(255,255,255,.95)");
    gr.addColorStop(1, "rgba(255,255,255,.22)");
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(cx, top + s * 1.2, s * 0.44, s * 0.36, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.5)";
    g.fillRect(cx - s * 0.08, top + s * 0.55, s * 0.16, s * 0.32);
    gr = g.createRadialGradient(cx - s * 0.08, top + s * 0.32, 4, cx, top + s * 0.38, s * 0.26);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,.3)");
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(cx, top + s * 0.38, s * 0.17, s * 0.22, 0, 0, TAU);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "rgba(0,0,0,.55)";
    g.beginPath();
    g.ellipse(cx, top + s * 0.22, s * 0.18, s * 0.1, 0, Math.PI, 0);
    g.fill();
    g.globalCompositeOperation = "source-over";
  },
};

/** Shapes drawn with tones (not solid words): lower include threshold. */
export const TONAL: Partial<Record<ShapeKind, true>> = { computer: true, graph: true, portrait: true };
