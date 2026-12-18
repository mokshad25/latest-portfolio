import { Icon } from "../Icons";
import { Magnetic } from "../Magnetic";
import type { SocialIcon } from "@/content/types";

const links: { icon: SocialIcon; label: string; url: string; external: boolean }[] = [
  { icon: "github", label: "GitHub", url: "https://github.com/mokshad25", external: true },
  { icon: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/mokshad-kanaujia/", external: true },
  { icon: "email", label: "Email Mokshad", url: "mailto:mokshadkanaujia@gmail.com", external: false },
];

/**
 * Hero: one centred screen. The ASCII swarm draws the headline into the anchor box
 * (tagline plus name); three icon links and the work button sit beneath it.
 * The HTML lines inside the box show only while the swarm is not drawing.
 */
export function Hero() {
  return (
    <section
      data-ascii="title"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col items-center justify-center bg-[var(--bg)] pb-[var(--space-lg)] pt-[var(--nav-h)]"
    >
      <h1 id="hero-title" className="sr-only">
        Building AI that ships to real users. Mokshad Kanaujia.
      </h1>

      <div data-ascii-box className="relative h-[60svh] w-[min(1200px,92vw)] md:h-[52svh]">
        <div aria-hidden className="hero-fallback absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="display m-0 text-[length:var(--text-display)] uppercase leading-[0.98] text-[var(--text)]">
            Building AI that
            <br />
            ships to real users
          </p>
          <p className="display m-0 mt-[0.6em] text-[calc(var(--text-display)*0.45)] uppercase leading-none text-[var(--text-muted)]">
            Mokshad Kanaujia
          </p>
        </div>
      </div>

      <ul className="mt-8 flex items-center gap-6">
        {links.map((l) => (
          <li key={l.icon}>
            <a
              href={l.url}
              aria-label={l.label}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="grid h-11 w-11 place-items-center rounded-[var(--radius-input)] text-[var(--text-muted)] transition-colors duration-[var(--dur-short)] hover:text-[var(--text)]"
            >
              <Icon name={l.icon} className="h-6 w-6" />
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <Magnetic>
          <a href="#projects" className="key key--primary">
            <span data-magnetic-inner className="inline-block">View my work</span>
          </a>
        </Magnetic>
      </div>
    </section>
  );
}
