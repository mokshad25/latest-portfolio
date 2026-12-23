import { portfolio } from "@/content/portfolio";
import { RESUME_URL } from "@/lib/site";
import { IncidentTrace } from "../trace/IncidentTrace";
import s from "./sections.module.css";

export function Hero() {
  const { meta } = portfolio;
  return (
    <div className={s.hero}>
      <div className={`shell ${s.heroTop}`}>
        <h1>
          <span className={s.heroName}>{meta.name}</span>
          <span className={`wide ${s.heroLine}`}>{meta.headline}</span>
        </h1>
        <div className={s.heroFoot}>
          <p className="lead">{meta.subline}</p>
          <div className={s.actions}>
            <a href="#work" className="btn btn--solid">See the work</a>
            {RESUME_URL ? (
              <a href={RESUME_URL} className="btn" target="_blank" rel="noopener">Résumé</a>
            ) : (
              <a href={`mailto:${meta.email}`} className="btn">Email me</a>
            )}
          </div>
        </div>
      </div>
      <div className={s.heroChart}>
        <IncidentTrace hero />
      </div>
    </div>
  );
}
