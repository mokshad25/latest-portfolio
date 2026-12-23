import { portfolio } from "@/content/portfolio";
import { RESUME_URL } from "@/lib/site";
import { CopyEmail } from "../CopyEmail";
import s from "./sections.module.css";

export function Contact() {
  const { meta, socials } = portfolio;
  return (
    <section id="contact" aria-labelledby="contact-title" className={`section shell ${s.contact}`}>
      <h2 id="contact-title" className={`wide ${s.contactTitle}`} data-quake="0.8">{meta.closingLine}</h2>
      <a href={`mailto:${meta.email}`} className={s.mail}>{meta.email}</a>
      <div className={s.actions}>
        <CopyEmail email={meta.email} />
        {socials.filter((x) => x.icon !== "email").map((x) => (
          <a key={x.label} href={x.url} target="_blank" rel="noopener" className="btn">{x.label}</a>
        ))}
        {RESUME_URL && <a href={RESUME_URL} target="_blank" rel="noopener" className="btn">Résumé</a>}
      </div>
      <p className="muted">{meta.availability}</p>
    </section>
  );
}
