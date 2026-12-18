"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <a href={`mailto:${email}`} className="display whitespace-nowrap text-[clamp(1.25rem,5.6vw,5rem)] text-[var(--text)] underline decoration-[var(--line-2)] decoration-1 underline-offset-[0.15em] transition-[text-decoration-color] duration-[var(--dur-short)] hover:decoration-[var(--text)]">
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
        className="key"
      >
        <span aria-live="polite">{copied ? "Copied ✓" : "Copy email"}</span>
      </button>
    </div>
  );
}
