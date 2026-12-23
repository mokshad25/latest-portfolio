import Link from "next/link";
import { portfolio } from "@/content/portfolio";
import s from "./sections.module.css";

export function Achievements() {
  const { achievements, certificates, projects } = portfolio;
  const title = (slug?: string) => projects.find((p) => p.slug === slug)?.title;
  return (
    <section id="achievements" aria-labelledby="achievements-title" className="section shell">
      <h2 id="achievements-title" className="h-section" data-quake="0.4">Built under deadline</h2>
      <ul className={s.awards}>
        {achievements.map((a) => (
          <li key={a.title}>
            <h3 className="h-title">{a.title}</h3>
            <p className="muted">{[a.organiser, a.date].filter(Boolean).join(", ")}</p>
            <p>
              {a.result && <strong>{a.result} with </strong>}
              <Link href={`/projects/${a.project}`} className="link tap">{title(a.project)}</Link>
            </p>
          </li>
        ))}
      </ul>
      <div className={s.certs}>
        <h3 className="h-title">Certificates</h3>
        <ul>
          {certificates.map((c) => (
            <li key={c.title}>
              {c.title} <span className="muted">{c.issuer}, {c.date}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
