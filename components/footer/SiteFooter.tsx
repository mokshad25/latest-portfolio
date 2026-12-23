"use client";

import { portfolio } from "@/content/portfolio";
import { scrollToTop } from "@/lib/lenis";
import { RunnerGame } from "./RunnerGame";
import s from "./footer.module.css";

export function SiteFooter() {
  const { meta, socials } = portfolio;
  return (
    <footer className={`shell ${s.root}`}>
      <p className={s.gamehead}>Got a minute? Beat my score.</p>
      <RunnerGame />
      <div className={s.bottom}>
        <p className="muted">© 2026 {meta.name}</p>
        <ul className={s.links}>
          {socials.map((x) => (
            <li key={x.label}>
              <a href={x.url} className="link" {...(x.icon === "email" ? {} : { target: "_blank", rel: "noopener" })}>{x.label}</a>
            </li>
          ))}
          <li>
            <button type="button" className="link" onClick={scrollToTop}>Back to top</button>
          </li>
        </ul>
      </div>
    </footer>
  );
}
