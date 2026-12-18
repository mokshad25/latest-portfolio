"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <a href={`mailto:${email}`} className="display break-all text-[clamp(2rem,6vw,6rem)] text-[var(--text)] underline decoration-[var(--line)] decoration-1 underline-offset-[0.15em] transition-colors hover:decoration-[var(--text)]">
        {email}
      </a>
      <button
        type="button"
        data-cursor="copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {}
        }}
        className="label border border-[var(--text)] px-4 py-3 transition-colors hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] active:opacity-80"
      >
        <span aria-live="polite">{copied ? "Copied ✓" : "Copy email"}</span>
      </button>
    </div>
  );
}
