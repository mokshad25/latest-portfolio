import { portfolio } from "@/content/portfolio";
import { Rich } from "@/lib/text";
import { AboutFacets } from "../AboutFacets";
import { Reveal } from "../Reveal";
import { SectionHeader } from "../SectionHeader";

export function About() {
  const { about, meta } = portfolio;
  const photo = about.photo ?? meta.portrait ?? "/media/portrait-placeholder.svg";
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-5 py-28 sm:px-8 md:py-40">
      <SectionHeader id="about" kicker="About" title={<>One engineer, <em className="text-[var(--text-muted)]">four</em> ways.</>} />
      <div className="grid gap-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <AboutFacets facets={about.facets} photo={photo} alt={about.photo || meta.portrait ? `Portrait of ${meta.name}` : "Portrait placeholder"} />
        </div>
        <div className="md:col-span-7">
          <Reveal className="flex flex-col gap-5 text-lg">
            {about.paragraphs.map((p) => (
              <p key={p} className="max-w-2xl">
                <Rich>{p}</Rich>
              </p>
            ))}
          </Reveal>
          <dl className="mt-12 grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)] lg:grid-cols-3">
            {about.facts.map((f) => (
              <div key={f.label} className="bg-[var(--bg)] p-4">
                <dt className="label text-[var(--text-faint)]">{f.label}</dt>
                <dd className="mt-1 text-[15px]">
                  <Rich>{f.value}</Rich>
                </dd>
              </div>
            ))}
          </dl>
          {about.currently?.length ? (
            <div className="mt-12">
              <h3 className="label mb-4 text-[var(--text-faint)]">Currently</h3>
              <ul className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {about.currently.map((c) => (
                  <li key={c.label} className="flex gap-6 py-3">
                    <span className="label w-24 shrink-0 pt-1 text-[var(--text-faint)]">{c.label}</span>
                    <span>
                      <Rich>{c.value}</Rich>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
