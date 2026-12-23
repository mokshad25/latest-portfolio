"use client";

import { Children, cloneElement, isValidElement, useEffect, useRef, type CSSProperties, type ReactElement, type ReactNode } from "react";

/** Children rise in once, in order, as the group enters. Visible without JS and with reduced motion (globals.css). */
export function Reveal({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol" | "dl" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        el.setAttribute("data-in", "");
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as never} data-reveal className={className}>
      {Children.map(children, (c, i) =>
        isValidElement(c) ? cloneElement(c as ReactElement<{ style?: CSSProperties }>, { style: { ...(c.props as { style?: CSSProperties }).style, "--i": i } as CSSProperties }) : c
      )}
    </Tag>
  );
}
