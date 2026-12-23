"use client";

import { useEffect, useRef } from "react";
import { useSite } from "../SiteProvider";
import s from "./footer.module.css";

/*
 * Footer endless runner. The ground line doubles as the footer divider.
 * Ported closely from references/footer-prototype.html (first script).
 */

const S = (t: string) => t.trim().split("\n").map((r) => r.trim());

/* ---------- the man: hand-drawn head and hoodie bitmaps on a procedural limb rig ---------- */
const MW = 30;
const MH = 38;
const STAND_H = 33;
const DUCK_H = 16;

const HD = {
  o: S(`
...hhhhhh...
..hXXXXXXhh.
.hXhhhhhhhhh
.Xhhhhhhhhh.
XXXhhhffffh.
XXXhhffffff.
XXXhffffofff
XXXhffffofff
.hhffffffff.
..hfffoooff.
...ffffffff.
....fffff...`),
  x: S(`
...hhhhhh...
..hXXXXXXhh.
.hXhhhhhhhhh
.Xhhhhhhhhh.
XXXhhhffffh.
XXXhhffofof.
XXXhffffofff
XXXhfffofoff
.hhffffffff.
..hffffofff.
...ffffffff.
....fffff...`),
  b: S(`
...hhhhhh...
..hXXXXXXhh.
.hXhhhhhhhhh
.Xhhhhhhhhh.
XXXhhhffffh.
XXXhhffffff.
XXXhffffffff
XXXhfffoooff
.hhffffffff.
..hfffoooff.
...ffffffff.
....fffff...`),
};
const TR = S(`
...XXXXX..
..XXXXXXX.
ggXXXXXXXX
ggXXXXXXXX
ggXXXXXXXX
ggXXXXXXXX
ggXXXXXXXX
.gXXXXXXX.
..XXXXXXX.
..XXXXXXX.`);
const TRD = S(`
..ggggg.....
.gXXXXXXXX..
XXXXXXXXXXX.
XXXXXXXXXXXX
.XXXXXXXXXX.
..XXXXXXX...`);

const OB: Record<string, string[]> = {
  laptop: S(`
..XXXXXXXXXXXX..
..XooooooooooX..
..XoXXXooXXooX..
..XooooooooooX..
..XoXXXXXooooX..
..XooooooooooX..
..XooooooooooX..
..XXXXXXXXXXXX..
XXXXXXXXXXXXXXXX
.XXXXXXXXXXXXXX.`),
  books: S(`
.XXXXXXXXXX.
.XoooooooXX.
.XXXXXXXXXX.
XXXXXXXXXXX.
XoooooooooXX
XXXXXXXXXXXX
..XXXXXXXXXX
..XoooooooXX
..XXXXXXXXXX
.XXXXXXXXXXX
.XoooooooooX
.XXXXXXXXXXX`),
  mug: S(`
..X..X....
.X..X.....
..X..X....
XXXXXXXX..
XooooooXXX
XooooooX.X
XooooooX.X
XooooooXXX
XooooooX..
.XXXXXX...`),
  bug: S(`
...X....X...
....X..X....
...XXXXXX...
X.XXXXXXXX.X
.XXXXoXXXXX.
X.XXXXXXXX.X
.XXXXXXXXXX.
X.XXXXXXXX.X
...XX..XX...`),
  tall: S(`
.XXXXXXXXXX.
.XoooooooXX.
.XXXXXXXXXX.
XXXXXXXXXXX.
XoooooooooXX
XXXXXXXXXXXX
..XXXXXXXXXX
..XoooooooXX
..XXXXXXXXXX
.XXXXXXXXXXX
.XoooooooooX
.XXXXXXXXXXX
.XXXXXXXXXX.
.XoooooooXX.
.XXXXXXXXXX.
XXXXXXXXXXX.
XoooooooooXX
XXXXXXXXXXXX`),
};
const PLANE = [
  S(`
XX.............
.XXXX..........
.XXXXXXXX......
..XXXXXXXXXXXXX
..XXXooXXXXXX..
...XXX.........`),
  S(`
...............
XXXXX..........
.XXXXXXXX......
..XXXXXXXXXXXXX
..XXXooXXXXXX..
..XXX..........`),
];
const CLOUD = S(`
......XXXX......
...XXXo..oXXX...
.XXo........oXX.
XXXXXXXXXXXXXXXX`);

const HI_KEY = "runner-hi";

type Ob = { k: string; x: number; y: number; w: number; h: number };

export function RunnerGame() {
  const { theme } = useSite();
  const boxRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef<() => void>(() => {});

  useEffect(() => {
    const box = boxRef.current!;
    const cv = cvRef.current!;
    const g = cv.getContext("2d")!;

    /* rig canvas */
    const mc = document.createElement("canvas");
    mc.width = MW;
    mc.height = MH;
    const m = mc.getContext("2d")!;
    let MS = 2; // screen pixels per rig pixel

    let W = 0;
    let H = 0;
    let DPR = 1;
    let PX = 3;
    let GY = 0;
    const css = (n: string) => getComputedStyle(box).getPropertyValue(n).trim();
    let INK = "#EDEDED";
    let BG = "#000000";
    let MUT = "#7B7B7B";
    let LINE = "#3A3A3A";
    let FONT = "13px monospace";
    function colors() {
      INK = css("--f-ink") || INK;
      BG = css("--f-bg") || BG;
      MUT = css("--f-mut") || MUT;
      LINE = css("--f-line") || LINE;
      const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim();
      FONT = `13px ${fam || "monospace"}`;
    }
    colorsRef.current = colors;

    const dot = (x: number, y: number, sz: number, c: string) => {
      m.fillStyle = c;
      m.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
    };
    const seg = (x0: number, y0: number, x1: number, y1: number, sz: number, c: string) => {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, sz, c);
      }
    };
    const P2 = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l];
    const limb = (x: number, y: number, a1: number, a2: number, l1: number, l2: number, sz: number, c: string) => {
      const [kx, ky] = P2(x, y, a1, l1);
      const [ex, ey] = P2(kx, ky, a2, l2);
      seg(x, y, kx, ky, sz, c);
      seg(kx, ky, ex, ey, sz, c);
      return [ex, ey];
    };
    const bmp = (R: string[], x: number, y: number, I: string, G: string) => {
      x = Math.round(x);
      y = Math.round(y);
      R.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) {
          const ch = r[i];
          if (ch === ".") continue;
          m.fillStyle = ch === "X" || ch === "f" ? I : ch === "g" || ch === "h" ? G : BG;
          m.fillRect(x + i, y + j, 1, 1);
        }
      });
    };

    function rig(pose: string, ph: number) {
      m.clearRect(0, 0, MW, MH);
      const I = INK;
      const G = MUT;
      let eyes: "o" | "x" | "b" = "o";
      if (pose === "duck") {
        const sn = Math.sin(ph);
        const ff = limb(7, 30, 1.9 + 0.3 * sn, 0.5, 3.5, 3.5, 2, G);
        seg(ff[0], ff[1], ff[0] + 2, ff[1], 2, G);
        bmp(TRD, 3, 25, I, G);
        const nf = limb(9, 30, 1.9 - 0.3 * sn, 0.5, 3.5, 3.5, 3, I);
        seg(nf[0] - 1, nf[1], nf[0] + 2, nf[1], 2, I);
        bmp(HD.o, 13, 20, I, G);
        const na = limb(13, 27, 1.0, 0.2, 3, 3, 2, I);
        dot(na[0], na[1], 2, I);
        return;
      }
      let hip = [15, 24];
      let lean = 0;
      let legN: number[];
      let legF: number[];
      let armN: number[];
      let armF: number[];
      let bob = 0;
      if (pose === "run") {
        const sn = Math.sin(ph);
        const c = Math.cos(ph);
        bob = -Math.round(Math.abs(Math.sin(ph)) * 1.2);
        lean = 1;
        legN = [0.85 * sn, 0.85 * sn - (0.2 + 1.3 * Math.max(0, -c))];
        legF = [-0.85 * sn, -0.85 * sn - (0.2 + 1.3 * Math.max(0, c))];
        armN = [-0.9 * sn, -0.9 * sn + 1.5];
        armF = [0.9 * sn, 0.9 * sn + 1.5];
      } else if (pose === "jump") {
        hip = [15, 22];
        lean = 1;
        legN = [1.1, -0.4];
        legF = [0.5, -1.0];
        armN = [2.4, 2.9];
        armF = [-2.0, -1.4];
      } else if (pose === "dead") {
        legN = [0.25, 0.05];
        legF = [-0.25, -0.05];
        armN = [2.6, 3.0];
        armF = [-2.5, -3.0];
        eyes = "x";
      } else {
        legN = [0.1, 0.02];
        legF = [-0.1, -0.02];
        const wave = Math.floor(ph / 9) % 4 === 0;
        armN = wave ? [2.7, 2.4 + Math.sin(ph * 3) * 0.5] : [-0.1, 0.25];
        armF = [0.1, 0.2];
        eyes = Math.floor(ph * 4) % 37 === 0 ? "b" : "o";
        bob = Math.round(Math.sin(ph * 0.6) * 0.5);
      }
      const hx = hip[0];
      const hy = hip[1] + bob;
      const tx = hx - 5 + lean;
      const ty = hy - 10;
      const fa = limb(tx + 4, ty + 3, armF[0], armF[1], 4, 3.5, 2, G);
      dot(fa[0], fa[1], 2, G);
      const ff = limb(hx - 1, hy, legF[0], legF[1], 5.5, 5.5, 2, G);
      seg(ff[0], ff[1], ff[0] + 3, ff[1], 2, G);
      bmp(TR, tx, ty, I, G);
      const nf = limb(hx + 1, hy, legN[0], legN[1], 5.5, 5.5, 3, I);
      seg(nf[0] - 1, nf[1] + 0.5, nf[0] + 3, nf[1] + 0.5, 2, I);
      bmp(HD[eyes], tx - 1 + lean, ty - 11, I, G);
      const na = limb(tx + 6, ty + 3, armN[0], armN[1], 4, 3.5, 2, I);
      dot(na[0], na[1], 2, I);
    }
    function drawMan(x: number, groundY: number, pose: string, ph: number, air: number) {
      const sw = Math.max(6, 22 - air * 0.12) * MS * 0.5;
      g.fillStyle = LINE;
      g.fillRect(Math.round(x + 15 * MS - sw / 2), GY - 2, Math.round(sw), 2);
      rig(pose, ph);
      g.imageSmoothingEnabled = false;
      g.drawImage(mc, Math.round(x), Math.round(groundY - MH * MS), MW * MS, MH * MS);
    }

    function size() {
      DPR = Math.min(2, devicePixelRatio || 1);
      W = box.clientWidth;
      H = box.clientHeight;
      cv.width = W * DPR;
      cv.height = H * DPR;
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      PX = W < 520 ? 2 : 3;
      MS = W < 520 ? 1.5 : 2;
      GY = H - 1;
      colors();
    }
    const spr = (rows: string[], x: number, y: number, col = INK) => {
      const w = rows[0].length;
      for (let r = 0; r < rows.length; r++)
        for (let c = 0; c < w; c++) {
          const ch = rows[r][c];
          if (ch === ".") continue;
          g.fillStyle = ch === "X" ? col : BG;
          g.fillRect(Math.round(x + c * PX), Math.round(y + r * PX), PX, PX);
        }
    };
    const hb = (rows: string[]) => ({ w: rows[0].length * PX, h: rows.length * PX });

    /* ---------- state ---------- */
    let hi = 0;
    try {
      hi = +(localStorage.getItem(HI_KEY) || 0) || 0;
    } catch {}
    let state: "idle" | "run" | "dead" = "idle";
    let score = 0;
    let speed = 0;
    let t = 0;
    let obs: Ob[] = [];
    let clouds: { x: number; y: number }[] = [];
    let dust: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let spawnIn = 0;
    let flash = 0;
    let ducking = false;
    let downHeld = false;
    let deadAt = 0;
    const man = { x: 0, y: 0, vy: 0, ground: true };
    const setTouch = () => {
      box.style.touchAction = state === "run" ? "none" : "pan-y";
    };
    function reset() {
      score = 0;
      speed = 6.2;
      obs = [];
      spawnIn = 40;
      man.x = Math.max(24, W * 0.06);
      man.y = 0;
      man.vy = 0;
      man.ground = true;
      ducking = false;
      dust = [];
    }
    const initClouds = () => {
      clouds = Array.from({ length: 4 }, (_, i) => ({ x: W * (0.15 + i * 0.24) + Math.random() * 60, y: 12 + Math.random() * 40 }));
    };
    const manH = () => (ducking ? DUCK_H : STAND_H) * MS;

    /* ---------- input ---------- */
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.5 });
    io.observe(box);
    function puff(x: number, y: number) {
      for (let i = 0; i < 5; i++) dust.push({ x: x + Math.random() * 10, y: y - 2, vx: -1 - Math.random() * 2, vy: -Math.random() * 1.5, life: 1 });
    }
    function start() {
      if (state === "dead" && performance.now() - deadAt < 450) return;
      reset();
      state = "run";
      setTouch();
    }
    function jump() {
      if (state !== "run") {
        start();
        return;
      }
      if (man.ground && !ducking) {
        man.vy = -13.2;
        man.ground = false;
        puff(man.x + 4 * MS, GY);
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (!visible && document.activeElement !== box) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tgt = e.target as HTMLElement | null;
      if (tgt && tgt !== box && (tgt.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(tgt.tagName))) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (!e.repeat) jump();
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        if (state === "run") {
          e.preventDefault();
          downHeld = true;
          if (!man.ground) man.vy += 6;
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowDown" || e.code === "KeyS") downHeld = false;
      if ((e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") && man.vy < -6) man.vy = -6;
    };
    let touchY: number | null = null;
    const onDown = (e: PointerEvent) => {
      touchY = e.clientY;
      jump();
    };
    const onMove = (e: PointerEvent) => {
      if (touchY !== null && e.clientY - touchY > 24 && state === "run") downHeld = true;
    };
    const onUp = () => {
      touchY = null;
      downHeld = false;
    };
    addEventListener("keydown", onKeyDown);
    addEventListener("keyup", onKeyUp);
    box.addEventListener("pointerdown", onDown);
    box.addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);

    /* ---------- loop ---------- */
    let last = performance.now();
    let raf = 0;
    function frame(now: number) {
      const dt = Math.min(2.5, (now - last) / 16.667);
      last = now;
      t += dt;
      g.clearRect(0, 0, W, H);
      // clouds
      clouds.forEach((c) => {
        if (state === "run") c.x -= 0.35 * dt;
        if (c.x < -60) c.x = W + Math.random() * 80;
        spr(CLOUD, c.x, c.y, LINE);
      });
      // ground line with texture
      g.fillStyle = LINE;
      g.fillRect(0, GY, W, 1.5);
      const off = state === "run" ? (t * speed) % 40 : 0;
      for (let x = -off; x < W; x += 40) {
        g.fillRect(x + 7, GY + 5, PX, 1);
        g.fillRect(x + 23, GY + 9, PX * 2, 1);
      }

      if (state === "run") {
        speed = Math.min(15, 6.2 + score / 600);
        score += dt * speed * 0.09;
        if (Math.floor(score / 100) > Math.floor((score - dt * speed * 0.09) / 100)) flash = 40;
        // physics
        ducking = downHeld && man.ground;
        man.vy += (downHeld ? 1.6 : 0.78) * dt;
        man.y += man.vy * dt;
        if (man.y >= 0) {
          if (!man.ground) puff(man.x + 4 * MS, GY);
          man.y = 0;
          man.vy = 0;
          man.ground = true;
        }
        // spawn
        spawnIn -= dt * speed;
        if (spawnIn <= 0) {
          const r = Math.random();
          let o: Ob;
          if (score > 250 && r < 0.24) {
            const ph = hb(PLANE[0]).h;
            const lvl = (Math.random() * 3) | 0;
            const y = lvl === 0 ? GY - ph - 2 * PX : lvl === 1 ? GY - Math.round(((DUCK_H + STAND_H) / 2) * MS) - ph : GY - STAND_H * MS - 46 - ph;
            o = { k: "plane", x: W + 10, y, ...hb(PLANE[0]) };
          } else {
            const keys = score > 500 ? ["laptop", "books", "mug", "bug", "tall"] : ["laptop", "books", "mug", "bug"];
            const k = keys[(Math.random() * keys.length) | 0];
            const b = hb(OB[k]);
            o = { k, x: W + 10, y: GY - b.h, ...b };
          }
          obs.push(o);
          // occasional pair
          if (o.k !== "plane" && score > 350 && Math.random() < 0.18) {
            const k2 = ["mug", "bug", "books"][(Math.random() * 3) | 0];
            const b2 = hb(OB[k2]);
            obs.push({ k: k2, x: o.x + o.w + 4, w: b2.w, h: b2.h, y: GY - b2.h });
          }
          spawnIn = 260 + Math.random() * 320 + speed * 14;
        }
        obs.forEach((ob) => (ob.x -= speed * dt * (ob.k === "plane" ? 1.12 : 1)));
        obs = obs.filter((ob) => ob.x > -80);
        // collision
        const mh = manH();
        const mx0 = man.x + (ducking ? 5 : 9) * MS;
        const mx1 = man.x + (ducking ? 25 : 20) * MS;
        const my1 = GY + man.y - MS;
        const my0 = my1 - mh + MS * 3;
        for (const ob of obs) {
          const ox0 = ob.x + PX;
          const ox1 = ob.x + ob.w - PX;
          const oy0 = ob.y + PX;
          const oy1 = ob.y + ob.h;
          if (mx1 > ox0 && mx0 < ox1 && my1 > oy0 && my0 < oy1) {
            state = "dead";
            deadAt = performance.now();
            downHeld = false;
            setTouch();
            if (score > hi) {
              hi = Math.floor(score);
              try {
                localStorage.setItem(HI_KEY, String(hi));
              } catch {}
            }
            break;
          }
        }
      }
      // dust
      dust.forEach((d) => {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.life -= 0.04 * dt;
        g.globalAlpha = Math.max(0, d.life);
        g.fillStyle = MUT;
        g.fillRect(d.x, d.y, PX, PX);
      });
      g.globalAlpha = 1;
      dust = dust.filter((d) => d.life > 0);
      // obstacles
      obs.forEach((ob) => {
        if (ob.k === "plane") spr(PLANE[Math.floor(t / 10) % 2], ob.x, ob.y);
        else spr(OB[ob.k], ob.x, ob.y);
      });
      // man
      const pose = state === "dead" ? "dead" : state !== "run" ? "idle" : ducking ? "duck" : !man.ground ? "jump" : "run";
      drawMan(man.x - 6 * MS, GY + man.y + 2 * MS, pose, state === "run" ? t * 0.36 : t * 0.05, -man.y);
      // HUD
      g.font = FONT;
      g.textBaseline = "top";
      g.textAlign = "right";
      const sc = String(Math.floor(score)).padStart(5, "0");
      const blink = flash > 0 && Math.floor(flash / 8) % 2 === 0;
      if (flash > 0) flash -= dt;
      g.fillStyle = MUT;
      g.fillText(`HI ${String(hi).padStart(5, "0")}`, W - 80, 6);
      if (!blink) {
        g.fillStyle = INK;
        g.fillText(sc, W, 6);
      }
      g.textAlign = "center";
      if (state === "idle") {
        g.fillStyle = INK;
        g.fillText("Bored? Press Space or tap to run.", W / 2, H / 2 - 30);
        g.fillStyle = MUT;
        g.fillText("Up to jump, Down to duck", W / 2, H / 2 - 10);
      }
      if (state === "dead") {
        g.fillStyle = INK;
        g.fillText("G A M E   O V E R", W / 2, H / 2 - 34);
        g.fillStyle = MUT;
        g.fillText(Math.floor(score) >= hi && hi > 0 ? "New high score. Space or tap to retry." : "Space or tap to retry", W / 2, H / 2 - 14);
      }
      raf = requestAnimationFrame(frame);
    }

    let rt: ReturnType<typeof setTimeout>;
    let lastW = -1;
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === lastW) return;
      lastW = box.clientWidth;
      clearTimeout(rt);
      rt = setTimeout(() => {
        size();
        initClouds();
        if (state !== "run") man.x = Math.max(24, W * 0.06);
      }, 150);
    });

    let alive = true;
    const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";
    document.fonts
      .load(`13px ${fam}`)
      .catch(() => {})
      .finally(() => {
        if (!alive) return;
        size();
        lastW = W;
        reset();
        initClouds();
        setTouch();
        ro.observe(box);
        last = performance.now();
        raf = requestAnimationFrame(frame);
      });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      io.disconnect();
      ro.disconnect();
      removeEventListener("keydown", onKeyDown);
      removeEventListener("keyup", onKeyUp);
      box.removeEventListener("pointerdown", onDown);
      box.removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
    };
  }, []);

  // theme change: re-read colours once the new [data-theme] applies (the loop redraws every frame)
  useEffect(() => {
    const id = requestAnimationFrame(() => colorsRef.current());
    return () => cancelAnimationFrame(id);
  }, [theme]);

  return (
    <div
      ref={boxRef}
      className={s.game}
      tabIndex={0}
      role="application"
      aria-label="Mini runner game. Press Space or tap to jump, Down arrow to duck."
    >
      <canvas ref={cvRef} />
    </div>
  );
}
