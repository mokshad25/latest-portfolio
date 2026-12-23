"use client";

import { useEffect, useRef, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  };
  return (
    <button type="button" className="btn btn--solid" onClick={copy}>
      <span aria-live="polite">{state === "copied" ? "Email copied" : state === "failed" ? "Couldn’t copy, select it above" : "Copy email"}</span>
    </button>
  );
}
