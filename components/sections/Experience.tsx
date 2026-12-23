import { portfolio } from "@/content/portfolio";
import { Reveal } from "../Reveal";
import s from "./sections.module.css";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="section shell">
      <h2 id="experience-title" className="h-section" data-quake="0.4">From UI intern to AI team lead</h2>
      <Reveal as="ol" className={s.jobs}>
        {portfolio.experience.map((j) => (
          <li key={j.company} className={s.job}>
            <p className={s.when}>
              {j.start && <span>{j.start} to {j.end}</span>}
              <span className="muted">{[j.type, j.location].filter(Boolean).join(", ")}</span>
            </p>
            <div className={s.jobBody}>
              <h3 className="h-title">{j.role}</h3>
              <p className="lead muted">{j.company}</p>
              <ul>
                {j.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {j.tech.length > 0 && <p className="small muted">{j.tech.join(", ")}</p>}
            </div>
          </li>
        ))}
      </Reveal>
    </section>
  );
}
