/**
 * Lightweight "snapshot" of what is on screen, drawn into a 2D canvas.
 * Used by the ASCII veil (sampled to a character grid) and the glass-shatter
 * transition (cut into shards). It draws backgrounds, borders, images/canvases
 * and text in their real fonts — enough to read as the page, without a heavy
 * DOM-to-image library.
 */
export function rasterizeViewport(root: HTMLElement = document.body, scale = 1): HTMLCanvasElement {
  const W = innerWidth, H = innerHeight;
  const c = document.createElement("canvas");
  c.width = Math.round(W * scale);
  c.height = Math.round(H * scale);
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  const rootStyle = getComputedStyle(document.documentElement);
  ctx.fillStyle = rootStyle.getPropertyValue("--bg").trim() || "transparent";
  ctx.fillRect(0, 0, W, H);

  const visible = (r: DOMRect) => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W && r.width > 0 && r.height > 0;

  const walk = (el: Element, inheritedOpacity: number) => {
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;
    if ((el as HTMLElement).dataset?.rasterSkip !== undefined) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    const op = inheritedOpacity * parseFloat(cs.opacity || "1");
    if (op < 0.02) return;
    const r = el.getBoundingClientRect();
    if (cs.position === "fixed" && el !== root && (el as HTMLElement).dataset?.rasterFixed === undefined) {
      // fixed overlays (grain, cursor) are skipped unless opted in
      if (!el.closest("header")) return;
    }

    if (visible(r) && el instanceof HTMLElement) {
      ctx.globalAlpha = op;
      const bg = cs.backgroundColor;
      const radius = parseFloat(cs.borderTopLeftRadius) || 0;
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent" && el !== document.body) {
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(r.left, r.top, r.width, r.height, Math.min(radius, r.height / 2, r.width / 2));
        ctx.fill();
      }
      const bw = parseFloat(cs.borderTopWidth) || 0;
      if (bw > 0 && cs.borderTopStyle !== "none") {
        ctx.strokeStyle = cs.borderTopColor;
        ctx.lineWidth = bw;
        ctx.beginPath();
        ctx.roundRect(r.left + bw / 2, r.top + bw / 2, r.width - bw, r.height - bw, Math.min(radius, r.height / 2, r.width / 2));
        ctx.stroke();
      } else if ((parseFloat(cs.borderBottomWidth) || 0) > 0 && cs.borderBottomStyle !== "none") {
        ctx.fillStyle = cs.borderBottomColor;
        ctx.fillRect(r.left, r.bottom - 1, r.width, parseFloat(cs.borderBottomWidth));
      }
      if (el instanceof HTMLImageElement && el.complete && el.naturalWidth) {
        try { ctx.drawImage(el, r.left, r.top, r.width, r.height); } catch {}
        return;
      }
      if (el instanceof HTMLCanvasElement && el.width > 0) {
        try { ctx.drawImage(el, r.left, r.top, r.width, r.height); } catch {}
        return;
      }
    }

    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) drawText(node as Text, cs, op);
      else if (node.nodeType === Node.ELEMENT_NODE) walk(node as Element, op);
    }
  };

  const range = document.createRange();
  const drawText = (t: Text, cs: CSSStyleDeclaration, op: number) => {
    const s = t.data;
    if (!s.trim()) return;
    ctx.globalAlpha = op;
    ctx.fillStyle = cs.color;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const fv = cs.fontVariationSettings;
    void fv;
    if ("letterSpacing" in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    ctx.textBaseline = "middle";
    const upper = cs.textTransform === "uppercase";
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(s))) {
      range.setStart(t, m.index);
      range.setEnd(t, m.index + m[0].length);
      const rects = range.getClientRects();
      if (!rects.length) continue;
      const rr = rects[0];
      if (!visible(rr)) continue;
      const word = upper ? m[0].toUpperCase() : m[0];
      // scale horizontally to match the browser's measured width (covers font-variation differences)
      const w = ctx.measureText(word).width || 1;
      const sx = rr.width / w;
      ctx.save();
      ctx.translate(rr.left, rr.top + rr.height / 2);
      if (Math.abs(sx - 1) > 0.02) ctx.scale(sx, 1);
      ctx.fillText(word, 0, 0);
      ctx.restore();
    }
  };

  walk(root, 1);
  ctx.globalAlpha = 1;
  return c;
}
