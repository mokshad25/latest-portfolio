"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { portfolio } from "@/content/portfolio";
import { getLenis } from "@/lib/lenis";
import { useSite } from "../SiteProvider";
import { ChalkName } from "./ChalkName";
import { RunnerGame } from "./RunnerGame";
import s from "./footer.module.css";

const istTime = () =>
  new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }) + " IST";

function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(istTime());
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{now}</span>;
}

/** Footer: chalk name with doodles, tagline, the runner game and the bottom bar. */
export function SiteFooter() {
  const { meta, socials } = portfolio;
  const { motionOff } = useSite();
  const by = (icon: string) => socials.find((x) => x.icon === icon);
  const gh = by("github");
  const li = by("linkedin");

  const toTop = () => {
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, instant ? { immediate: true } : { duration: 1.15 });
    else scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
  };

  return (
    <footer className={`${s.root} ${motionOff ? s.still : ""}`}>
      <div className="shell">
        <ChalkName />
        <p className={s.tag}>Building AI that ships to real users.</p>
        <div className={s.gamehead}>
          <span>Got a minute? Beat my score.</span>
        </div>
        <RunnerGame />
        <div className={s.bottom}>
          <span>
            © 2026 {meta.name}. Built in Chennai · <Clock />
          </span>
          <div className={s.links}>
            <a href={meta.resumeUrl}>Resume</a>
            <Link href="/#projects">Work</Link>
            {gh ? (
              <a className={s.strong} href={gh.url} target="_blank" rel="noopener">
                GitHub
              </a>
            ) : null}
            {li ? (
              <a className={s.strong} href={li.url} target="_blank" rel="noopener">
                LinkedIn
              </a>
            ) : null}
            <a className={s.strong} href={`mailto:${meta.email}`}>
              Email
            </a>
            <button type="button" className={s.top} onClick={toTop}>
              Back to top
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
