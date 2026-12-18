import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col items-start justify-center px-5 pt-24 sm:px-8">
      <p className="label text-[var(--text-faint)]">Error 404 — no signal</p>
      <h1 className="display mt-4 text-[clamp(3rem,10vw,10rem)]">
        Just <em className="text-[var(--text-muted)]">noise</em> here.
      </h1>
      <pre aria-hidden className="mt-6 font-[family-name:var(--font-mono)] text-[12px] leading-4 text-[var(--text-faint)]">
        {`.:-=+*#%@  4 0 4  @%#*+=-:.`}
      </pre>
      <Link href="/" className="label mt-10 bg-[var(--invert-bg)] px-5 py-3 text-[var(--invert-text)]">
        ← Back to the signal
      </Link>
    </section>
  );
}
