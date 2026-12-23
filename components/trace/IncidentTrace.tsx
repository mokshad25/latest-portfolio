"use client";

import { useState, type PointerEvent } from "react";
import { burst } from "@/content/traces/tremor-burst";
import s from "./trace.module.css";

const N = burst.seconds;
const share = burst.errors.map((e, i) => (burst.lines[i] ? e / burst.lines[i] : 0));
const LINE = share.map((v, i) => `${i ? "L" : "M"}${i} ${(100 - v * 100).toFixed(1)}`).join("");
const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
const pct = (t: number) => `${(t / N) * 100}%`;

/**
 * TREMOR's "burst" recording, plotted one point per second: the share of a payment service's log lines that
 * are errors. Point at it to read any second. `hero` waits for the opening circle before it draws.
 */
export function IncidentTrace({ hero = false }: { hero?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt(Math.min(N - 1, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * N))));
  };
  return (
    <figure className={`${s.incident} ${hero ? s.heroTrace : ""}`}>
      <div className={`${s.plot} chart-paper`} onPointerMove={onMove} onPointerLeave={() => setAt(null)}>
        <svg viewBox={`0 0 ${N} 100`} preserveAspectRatio="none" className={s.trace} role="img" aria-label="Error rate on a payment service over fifteen minutes. It stays near 2 percent, jumps to about 79 percent at 8 minutes for thirty seconds, then settles.">
          <path d={LINE} fill="none" stroke="var(--pen)" strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={`${s.note} mono`} style={{ left: pct(burst.fault[1] + 12) }}>
          <span>{clock(burst.fault[0])} fault starts</span>
          <strong>{clock(burst.alert)} TREMOR alerts</strong>
        </div>
        <span className={`${s.tick} ${s.tickStart} mono`}>0:00</span>
        <span className={`${s.tick} ${s.tickEnd} mono`}>15:00</span>
        {at !== null && (
          <div className={s.cross} style={{ left: pct(at) }}>
            <span className={`${s.read} mono`} data-flip={at > N * 0.8 || undefined}>
              {clock(at)} · {burst.errors[at]} of {burst.lines[at]} lines failed
            </span>
          </div>
        )}
      </div>
      <figcaption className="small muted">
        A test recording from TREMOR, my log monitor: fifteen minutes of errors on a payment service, one reading per second.
      </figcaption>
    </figure>
  );
}
