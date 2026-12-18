"use client";

import { useEffect, useRef } from "react";

/** Single line of text scaled so it spans its container edge to edge. */
export function FitText({ children, className = "", initialVw = 13.6 }: { children: string; className?: string; initialVw?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fit = () => {
      const w = wrap.current, t = text.current;
      if (!w || !t) return;
      t.style.fontSize = "100px";
      const ratio = w.clientWidth / t.getBoundingClientRect().width;
      t.style.fontSize = `${Math.floor(100 * ratio * 100) / 100}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrap} className="w-full overflow-hidden">
      <span ref={text} className={`inline-block whitespace-nowrap ${className}`} style={{ fontSize: `${initialVw}vw` }}>
        {children}
      </span>
    </div>
  );
}
