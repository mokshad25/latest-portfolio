import { portfolio } from "@/content/portfolio";
import { Rich } from "@/lib/text";
import { DitherImage } from "../DitherImage";
import { Icon } from "../Icons";
import { Magnetic } from "../Magnetic";

/**
 * Hero: text on seven columns, the dithered portrait in a cut panel on four,
 * a ruled strip of figures, socials and the round magnetic CTA beneath.
 */
export function Hero() {
  const { meta, heroStats, socials } = portfolio;
  return (
    <section
      data-ascii="title"
      aria-labelledby="hero-title"
      className="relative flex flex-col pt-[calc(var(--nav-h)+var(--space-xl))] md:pt-[calc(var(--nav-h)+var(--space-2xl))] lg:min-h-[100svh]"
    >
      <div data-ascii-box aria-hidden className="pointer-events-none absolute left-[var(--gutter)] top-[calc(var(--nav-h)+var(--space-xl))] h-[40svh] w-[calc(100%-2*var(--gutter))] opacity-35 md:w-[56%] lg:top-[calc(var(--nav-h)+var(--space-2xl))] lg:h-[56svh]" />
      <div className="shell grid flex-1 grid-cols-1 items-center gap-x-[var(--gap-columns)] gap-y-[var(--space-xl)] md:grid-cols-12">
        <div className="min-w-0 md:col-span-8 lg:col-span-7">
          <p className="label inline-flex items-center gap-2.5 text-[var(--text-muted)]">
            <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-[var(--text)]" />
            <Rich>{meta.label}</Rich>
          </p>
          <h1
            id="hero-title"
            className="mt-[var(--space-lg)] max-w-[14ch] text-[length:var(--text-display)] leading-[1.0] text-[var(--text)]"
          >
            {meta.headline.map((p, i) => (
              <span key={i}>{p.text}</span>
            ))}
          </h1>
          <p className="lead mt-[var(--space-lg)] max-w-[46ch] text-[var(--text-muted)]">
            <Rich>{meta.subline}</Rich>
          </p>
          <div className="mt-[var(--space-xl)] flex flex-wrap items-center gap-3">
            <Magnetic>
              <a href="#projects" className="key key--primary">
                <span data-magnetic-inner className="inline-block">View my work</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a href={meta.resumeUrl} target="_blank" rel="noopener" className="key">
                <span data-magnetic-inner className="inline-block">Resume</span>
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Portrait: dithered, in a cut panel; the round CTA rides its lower edge */}
        <div className="relative hidden min-w-0 md:col-span-4 md:col-start-9 md:block lg:-ml-8">
          <div className="relative">
            <div className="cut relative aspect-[4/5] w-full overflow-hidden">
              <DitherImage
                src={meta.portrait ?? "/media/portrait-placeholder.svg"}
                alt={meta.portrait ? `Portrait of ${meta.name}` : "Portrait placeholder"}
                style="ordered"
                cell={3}
                fit="contain"
                priority
              />
              {!meta.portrait && (
                <span className="tbd absolute left-3 top-3" title="Placeholder — set meta.portrait">
                  TBD photo
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Strip: figures · socials · round CTA */}
      <div className="shell mt-[var(--space-2xl)] pb-[var(--space-lg)] lg:mt-[var(--space-lg)]">
        <div className="grid grid-cols-1 items-end gap-[var(--space-xl)] border-t border-[var(--line)] pt-[var(--space-lg)] lg:grid-cols-12 lg:gap-x-[var(--gap-columns)]">
          <dl className="grid min-w-0 grid-cols-3 lg:col-span-7">
            {heroStats.slice(0, 3).map((s, i) => (
              <div
                key={s.label}
                className={`flex min-w-0 flex-col-reverse justify-end gap-1 pr-3 sm:pr-6 ${i > 0 ? "border-l border-[var(--line)] pl-3 sm:pl-6" : ""}`}
              >
                <dt className="label text-[var(--text-muted)]">
                  <Rich>{s.label}</Rich>
                </dt>
                <dd className="display m-0 text-[length:var(--text-2xl)] text-[var(--text)] sm:text-[length:var(--text-3xl)]">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center justify-between gap-6 lg:col-span-4 lg:col-start-9">
            <div className="flex items-center gap-1">
              <ul className="flex items-center gap-1">
                {socials.map((s) => (
                  <li key={s.label}>
                    <Magnetic strength={8} radius={50}>
                      <a
                        href={s.url}
                        target={s.icon === "email" ? undefined : "_blank"}
                        rel="noopener"
                        aria-label={s.label}
                        className="grid h-11 w-11 place-items-center rounded-[var(--radius-input)] text-[var(--text-muted)] transition-colors duration-[var(--dur-short)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
                      >
                        <Icon name={s.icon} />
                      </a>
                    </Magnetic>
                  </li>
                ))}
              </ul>
              <a
                href="#experience"
                className="label link ml-3 hidden min-h-11 items-center text-[var(--text-muted)] lg:flex"
              >
                Scroll
              </a>
            </div>
            <Magnetic strength={14} radius={100}>
              <a
                href="#contact"
                className="display grid h-[104px] w-[104px] shrink-0 place-items-center rounded-full bg-[var(--invert-bg)] text-center text-[length:var(--text-md)] text-[var(--invert-text)] transition-transform duration-[var(--dur-short)] ease-[var(--ease-out)] hover:scale-[1.04] active:scale-[0.97] lg:-mt-[120px] lg:h-[128px] lg:w-[128px] lg:text-[length:var(--text-lg)]"
              >
                <span data-magnetic-inner className="inline-block">{meta.ctaRound}</span>
              </a>
            </Magnetic>
          </div>
        </div>
        <p className="mt-[var(--space-lg)] text-[var(--text-muted)]">
          <Rich>{meta.humanLine}</Rich>
        </p>
      </div>
    </section>
  );
}
