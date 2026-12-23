"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getLenis } from "@/lib/lenis";
import { NAV_SECTIONS } from "@/lib/sections";
import s from "./nav.module.css";

export function Nav({ name, resume }: { name: string; resume?: string }) {
  const pathname = usePathname();
  const home = pathname === "/";
  const [active, setActive] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const href = (id: string) => (home ? `#${id}` : `/#${id}`);

  useEffect(() => {
    if (!home) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => setActive((a) => (e.isIntersecting ? e.target.id : a === e.target.id ? "" : a))), { rootMargin: "-45% 0px -54% 0px" });
    NAV_SECTIONS.forEach((x) => {
      const el = document.getElementById(x.id);
      if (el) io.observe(el);
    });
    return () => {
      io.disconnect();
      setActive("");
    };
  }, [home]);

  const open = () => {
    dialog.current!.showModal();
    getLenis()?.stop();
  };
  const close = () => dialog.current!.close();

  return (
    <header data-chrome={home ? "home" : "page"} className={s.header}>
      <a href="#main" className={s.skip}>Skip to content</a>
      <nav aria-label="Main" className={s.nav}>
        <Link href="/#top" className={s.name}>{name}</Link>
        <ul className={s.links}>
          {NAV_SECTIONS.map((x) => (
            <li key={x.id}>
              <a href={href(x.id)} aria-current={active === x.id ? "true" : undefined}>{x.label}</a>
            </li>
          ))}
          {resume && (
            <li>
              <a href={resume} target="_blank" rel="noopener">Résumé</a>
            </li>
          )}
        </ul>
        <button type="button" className={s.menuButton} onClick={open} aria-haspopup="dialog">Menu</button>
      </nav>
      <dialog ref={dialog} className={s.menu} aria-label="Menu" onClose={() => getLenis()?.start()} data-lenis-prevent>
        <button type="button" className={s.menuButton} onClick={close}>Close</button>
        <ul>
          {NAV_SECTIONS.map((x) => (
            <li key={x.id}>
              <a href={href(x.id)} onClickCapture={close}>{x.label}</a>
            </li>
          ))}
          {resume && (
            <li>
              <a href={resume} target="_blank" rel="noopener">Résumé</a>
            </li>
          )}
        </ul>
      </dialog>
    </header>
  );
}
