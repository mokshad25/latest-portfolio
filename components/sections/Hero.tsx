import { portfolio } from "@/content/portfolio";
import { Rich } from "@/lib/text";
import { DitherImage } from "../DitherImage";
import { FitText } from "../FitText";
import { Icon } from "../Icons";
import { Magnetic } from "../Magnetic";

export function Hero() {
  const { meta, heroStats, socials } = portfolio;
  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden px-5 pt-28 sm:px-8 sm:pt-32">
      <div className="relative z-10 grid flex-1 grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-8 lg:col-span-8">
          <p className="label flex items-center gap-3 text-[var(--text-muted)]">
            <span aria-hidden className="inline-block h-2 w-2 bg-[var(--text)]" />
            <Rich>{meta.label}</Rich>
          </p>
          <h1 id="hero-title" className="display mt-6 text-[clamp(3.1rem,8.2vw,10.5rem)] text-[var(--text-muted)]">
            {meta.headline.map((p, i) => (
              <span key={i} className={`${p.strong ? "text-[var(--text)]" : ""} ${p.italic ? "italic" : ""}`}>
                {p.text}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[38rem] text-[var(--text-muted)]">
            <Rich>{meta.subline}</Rich>
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Magnetic>
              <a
                href="#projects"
                className="label inline-flex items-center gap-3 bg-[var(--invert-bg)] px-6 py-4 text-[var(--invert-text)] transition-[filter] hover:brightness-90 active:brightness-75"
              >
                <span data-magnetic-inner className="inline-block">View my work ↓</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={meta.resumeUrl}
                target="_blank"
                rel="noopener"
                className="label inline-flex items-center gap-3 border border-[var(--text-muted)] px-6 py-4 transition-colors hover:border-[var(--text)] hover:bg-[var(--surface)] active:bg-[var(--line)]"
              >
                <span data-magnetic-inner className="inline-block">Resume ↗</span>
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Portrait: dithered cut-out over a soft grey circle */}
        <div className="relative hidden md:col-span-4 md:block">
          <div className="absolute right-0 top-4 aspect-[4/5] w-full max-w-[360px]">
            <div aria-hidden className="absolute inset-x-[8%] top-[12%] aspect-square rounded-full bg-[var(--surface)]" />
            <DitherImage
              src={meta.portrait ?? "/media/portrait-placeholder.svg"}
              alt={meta.portrait ? `Portrait of ${meta.name}` : "Portrait placeholder"}
              style="ordered"
              cell={3}
              fit="contain"
              priority
            />
            {!meta.portrait && (
              <span className="tbd absolute bottom-2 left-2" title="Placeholder — set meta.portrait">
                TBD photo
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom row: proof stats · socials · scroll cue */}
      <div className="relative z-10 mt-10 flex flex-wrap items-end justify-between gap-8">
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {heroStats.slice(0, 3).map((s) => (
            <div key={s.label}>
              <dt className="sr-only"><Rich>{s.label}</Rich></dt>
              <dd className="display text-4xl text-[var(--text)]">{s.value}</dd>
              <dd className="label mt-1 text-[var(--text-faint)]">
                <Rich>{s.label}</Rich>
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center gap-6">
          <ul className="flex items-center gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <Magnetic strength={8} radius={50}>
                  <a
                    href={s.url}
                    target={s.icon === "email" ? undefined : "_blank"}
                    rel="noopener"
                    aria-label={s.label}
                    className="grid h-10 w-10 place-items-center text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                  >
                    <Icon name={s.icon} />
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>
          <a href="#experience" className="label hidden items-center gap-2 text-[var(--text-faint)] hover:text-[var(--text)] sm:flex">
            Scroll <span aria-hidden className="inline-block animate-bounce">↓</span>
          </a>
        </div>
      </div>

      {/* Giant name, edge to edge, with the round magnetic CTA overlapping it */}
      <div className="relative z-0 -mx-5 mt-16 sm:-mx-8">
        <FitText className="loader-face select-none text-[var(--text)] uppercase">{meta.name}</FitText>
        <div className="absolute right-[4%] top-0 -translate-y-[88%] sm:-translate-y-1/2">
          <Magnetic strength={14} radius={100}>
            <a
              href="#contact"
              data-cursor="cta"
              className="label grid h-[96px] w-[96px] place-items-center rounded-full bg-[var(--invert-bg)] text-center text-[var(--invert-text)] transition-transform hover:scale-105 active:scale-95 sm:h-[140px] sm:w-[140px]"
            >
              <span data-magnetic-inner className="inline-block">{meta.ctaRound} ↗</span>
            </a>
          </Magnetic>
        </div>
      </div>
      <p className="display relative z-10 mb-6 mt-3 text-xl italic text-[var(--text-muted)] sm:text-2xl">
        <Rich>{meta.humanLine}</Rich>
      </p>
    </section>
  );
}
