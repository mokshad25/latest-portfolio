import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[80svh] flex-col items-start justify-center gap-6 pt-[var(--nav-h)]">
      <h1 className="wide text-[length:var(--t-project)]">Flat line.</h1>
      <svg viewBox="0 0 600 40" className="h-10 w-full max-w-[600px]" preserveAspectRatio="none" aria-hidden>
        <path d="M0 30L150 30L160 4L170 38L178 20L186 30L600 30" fill="none" stroke="var(--pen)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="lead">There is no page at this address.</p>
      <Link href="/" className="btn btn--solid">Go to the home page</Link>
    </section>
  );
}
