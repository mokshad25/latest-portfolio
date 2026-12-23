import Image from "next/image";
import { portfolio } from "@/content/portfolio";
import { Reveal } from "../Reveal";
import s from "./sections.module.css";

export function About() {
  const { about, meta } = portfolio;
  return (
    <section id="about" aria-labelledby="about-title" className={`section shell ${s.about}`}>
      <div className={s.portrait}>
        <Image src="/about/portrait-trace.webp" alt={`Portrait of ${meta.name}, drawn in horizontal pen lines`} width={960} height={1200} sizes="(max-width: 900px) 90vw, 40vw" />
      </div>
      <div className={s.aboutText}>
        <h2 id="about-title" className="h-section" data-quake="0.4">I think about how it fails first</h2>
        <Reveal className={s.paras}>
          {about.paragraphs.map((p) => (
            <p key={p} className="lead">{p}</p>
          ))}
        </Reveal>
        <dl className={s.aboutFacts}>
          {about.facts.map((f) => (
            <div key={f.label}>
              <dt className="muted">{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
