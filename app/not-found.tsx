import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col justify-center pt-[var(--nav-h)]">
      <div className="shell">
        <h1 className="text-[length:var(--text-display)]">
          Just <span className="pixel">noise</span> here.
        </h1>
        <p className="label mt-[var(--space-md)] text-[var(--text-muted)]">Error 404: no signal</p>
        <pre aria-hidden className="mt-[var(--space-lg)] font-[family-name:var(--font-mono)] text-[13px] leading-5 text-[var(--text-faint)]">
          {`.:-=+*#%@  4 0 4  @%#*+=-:.`}
        </pre>
        <Link href="/" className="key key--primary mt-[var(--space-xl)]">
          Back to the signal
        </Link>
      </div>
    </section>
  );
}
