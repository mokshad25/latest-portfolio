"use client";

import { useEffect, useRef, useState } from "react";
import type { DitherStyle } from "@/content/types";
import { cssVar, ditherTo, loadImage } from "@/lib/dither";
import { useSite } from "./SiteProvider";

/**
 * Image rendered as 1-bit dots in the current ink colour. With `reveal`, hovering the nearest
 * `.group` ancestor blooms the original full-colour image through (the only colour on the site).
 * The parent must reserve space (aspect ratio) — this fills it, so there is no layout shift.
 */
export function DitherImage({
  src,
  alt,
  style = "ordered",
  cell = 4,
  contrast = 1.15,
  reveal = false,
  fit = "cover",
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  style?: DitherStyle;
  cell?: number;
  contrast?: number;
  reveal?: boolean;
  fit?: "cover" | "contain";
  className?: string;
  priority?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const { theme } = useSite();
  const [inView, setInView] = useState(priority);

  useEffect(() => {
    if (inView || !box.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { rootMargin: "300px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [inView]);

  useEffect(() => {
    if (!inView) return;
    let alive = true;
    let img: HTMLImageElement | null = null;
    const draw = () => img && canvas.current && ditherTo(canvas.current, img, { style, cell, contrast, ink: cssVar("--text") }, fit);
    loadImage(src)
      .then((i) => {
        if (!alive) return;
        img = i;
        draw();
      })
      .catch(() => {});
    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = window.setTimeout(draw, 120);
    });
    if (box.current) ro.observe(box.current);
    return () => {
      alive = false;
      ro.disconnect();
      clearTimeout(t);
    };
  }, [inView, src, style, cell, contrast, fit, theme]);

  return (
    <div ref={box} className={`relative h-full w-full overflow-hidden ${className}`}>
      {reveal && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          aria-hidden
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className={`absolute inset-0 h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"} opacity-0 transition-opacity duration-500 ease-[var(--ease-out-expo)] group-hover:opacity-100 group-focus-within:opacity-100`}
        />
      )}
      <canvas
        ref={canvas}
        role="img"
        aria-label={alt}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${reveal ? "group-hover:opacity-0 group-focus-within:opacity-0" : ""}`}
      />
    </div>
  );
}
