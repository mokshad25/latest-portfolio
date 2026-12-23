"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { rasterizeViewport } from "@/lib/raster";
import { useSite } from "./SiteProvider";

type Detail = { href: string; x: number; y: number };
const EVT = "portfolio:shatter";

/** Break the current page into glass shards that fall away to reveal `href`. */
export function shatterTo(href: string, x = innerWidth / 2, y = innerHeight / 2) {
  window.dispatchEvent(new CustomEvent<Detail>(EVT, { detail: { href, x, y } }));
}

type Shard = { pts: [number, number][]; cx: number; cy: number; vx: number; vy: number; vr: number; delay: number };

/** Mounted once in the root layout so the overlay survives the route change. */
export function ShatterLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const { motionOff } = useSite();

  useEffect(() => {
    const onShatter = (e: Event) => {
      const { href, x, y } = (e as CustomEvent<Detail>).detail;
      const canvas = ref.current;
      if (motionOff || !canvas) {
        router.push(href);
        return;
      }
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const W = innerWidth, H = innerHeight;
      const snap = rasterizeViewport(document.body, dpr);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.display = "block";
      const ctx = canvas.getContext("2d")!;
      const edge = getComputedStyle(document.documentElement).getPropertyValue("--glass-edge").trim();
      ctx.drawImage(snap, 0, 0);

      // Polar mesh around the click → triangles
      const K = 7, J = 14;
      const maxR = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.05;
      const P: [number, number][][] = [];
      for (let k = 0; k <= K; k++) {
        const row: [number, number][] = [];
        const r = Math.pow(k / K, 1.35) * maxR;
        for (let j = 0; j < J; j++) {
          const a = (j / J) * Math.PI * 2 + (k ? (Math.random() - 0.5) * 0.35 : 0);
          const rr = k && k < K ? r * (0.9 + Math.random() * 0.2) : r;
          row.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
        }
        P.push(row);
      }
      const shards: Shard[] = [];
      const add = (pts: [number, number][]) => {
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        const dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy) || 1;
        shards.push({
          pts, cx, cy,
          vx: (dx / d) * (40 + Math.random() * 120),
          vy: (dy / d) * (40 + Math.random() * 80) - 60,
          vr: (Math.random() - 0.5) * 1.6,
          delay: (d / maxR) * 0.25 + Math.random() * 0.06,
        });
      };
      for (let k = 0; k < K; k++)
        for (let j = 0; j < J; j++) {
          const a = P[k][j], b = P[k][(j + 1) % J], c = P[k + 1][(j + 1) % J], d = P[k + 1][j];
          if (k === 0) add([a, c, d]);
          else {
            add([a, b, c]);
            add([a, c, d]);
          }
        }

      const lines = () => {
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.strokeStyle = edge;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 0.75;
        for (const s of shards) {
          ctx.beginPath();
          s.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
      };
      lines();

      const o = { t: 0 };
      const G = 1400;
      gsap.to(o, {
        t: 1.1,
        duration: 1.1,
        delay: 0.16,
        ease: "none",
        onStart: () => router.push(href),
        onUpdate: () => {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (const s of shards) {
            const t = Math.max(0, o.t - s.delay);
            const tx = s.vx * t, ty = s.vy * t + 0.5 * G * t * t;
            if (s.cy + ty > H + 200) continue;
            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.translate(s.cx + tx, s.cy + ty);
            ctx.rotate(s.vr * t);
            ctx.translate(-s.cx, -s.cy);
            ctx.globalAlpha = Math.max(0, 1 - t * 0.9);
            ctx.beginPath();
            s.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.closePath();
            ctx.save();
            ctx.clip();
            ctx.drawImage(snap, 0, 0, W, H);
            ctx.restore();
            ctx.strokeStyle = edge;
            ctx.globalAlpha *= 0.35;
            ctx.lineWidth = 0.6;
            ctx.stroke();
            ctx.restore();
          }
        },
        onComplete: () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          canvas.style.display = "none";
        },
      });
    };
    addEventListener(EVT, onShatter);
    return () => removeEventListener(EVT, onShatter);
  }, [motionOff, router]);

  return <canvas ref={ref} aria-hidden data-raster-skip className="pointer-events-none fixed inset-0 z-[90] hidden h-full w-full" />;
}

/** A link that shatters the page on the way to a case study. */
export function ShatterLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        shatterTo(href, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
      }}
    >
      {children}
    </a>
  );
}
