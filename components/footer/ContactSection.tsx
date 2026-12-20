"use client";

import { useEffect, useRef, useState } from "react";
import { portfolio } from "@/content/portfolio";
import { Rich } from "@/lib/text";
import { SectionHeader } from "../SectionHeader";
import { useSite } from "../SiteProvider";
import s from "./footer.module.css";

/** V. Contact: big mailto, copy button, links, availability line. */
export function ContactSection() {
  const { meta, socials } = portfolio;
  const { motionOff } = useSite();
  const [label, setLabel] = useState("Copy email");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // "Open to ... internships [TBD start date]" → sentence + dashed pill
  const m = meta.availability.match(/^(.*?)\s*\[([^\]]+)\]\s*$/);
  const availText = m ? m[1] : meta.availability;
  const availPill = m ? m[2] : null;

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(meta.email);
      ok = true;
    } catch {
      // older browsers / embedded views without the async Clipboard API permission
      const ta = document.createElement("textarea");
      ta.value = meta.email;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {}
      ta.remove();
    }
    setLabel(ok ? "Copied ✓" : "Press Ctrl+C");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel("Copy email"), 1800);
  };

  const links = socials.filter((x) => x.icon !== "email");

  return (
    <section id="contact" aria-labelledby="contact-title" className={`${s.contact} ${motionOff ? s.still : ""}`}>
      <div className="shell">
        <SectionHeader id="contact" kicker="Contact" title={<Rich>{meta.closingLine}</Rich>} />
        <div className={s.mailrow}>
          <a className={s.mail} href={`mailto:${meta.email}`}>
            {meta.email}
          </a>
          <button type="button" className={s.btn} onClick={copy}>
            <span aria-live="polite">{label}</span>
          </button>
        </div>
        <div className={s.btns}>
          {links.map((l) => (
            <a key={l.label} className={s.btn} href={l.url} target="_blank" rel="noopener">
              {l.label}
            </a>
          ))}
          <a className={s.btn} href={meta.resumeUrl} download>
            Download resume
          </a>
        </div>
        <div className={s.avail}>
          <i className={s.dot} aria-hidden />
          <span>{availText}</span>
          {availPill ? <span className={s.pill}>{availPill}</span> : null}
        </div>
      </div>
    </section>
  );
}
