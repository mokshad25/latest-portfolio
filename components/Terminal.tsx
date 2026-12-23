"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { portfolio } from "@/content/portfolio";
import { plain } from "@/lib/text";
import { useSite } from "./SiteProvider";
import { pauseLenis, resumeLenis, scrollToTarget } from "@/lib/lenis";

type Line = { kind: "in" | "out" | "err"; text: ReactNode };

/** Hidden terminal (Ctrl/Cmd+K) with a small CTF: find the hidden file, decode the flag. */
export function Terminal() {
  const { terminalOpen: open, setTerminalOpen: setOpen, setTheme, theme, recruiter, setRecruiter } = useSite();
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>(() => [
    { kind: "out", text: `signal@${portfolio.meta.monogram.toLowerCase()} — type "help". ${portfolio.terminal.hint}` },
  ]);
  const [value, setValue] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { meta, projects, skills, socials, terminal } = portfolio;
  const encoded = typeof btoa === "function" ? btoa(terminal.flag) : terminal.flag;

  useEffect(() => {
    if (!terminal.enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, setOpen, terminal.enabled]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open) {
      pauseLenis("terminal");
      if (!d.open) {
        d.showModal();
        setTimeout(() => input.current?.focus(), 30);
      }
    } else {
      resumeLenis("terminal");
      if (d.open) d.close();
    }
    return () => resumeLenis("terminal");
  }, [open]);

  useEffect(() => {
    out.current?.scrollTo({ top: out.current.scrollHeight });
  }, [lines]);

  if (!terminal.enabled) return null;

  const files: Record<string, string> = {
    "readme.txt": `${meta.name}. ${plain(meta.subline)}`,
    "contact.txt": `${meta.email}\n${socials.map((s) => `${s.label}: ${s.url}`).join("\n")}`,
    "availability.txt": plain(meta.availability),
  };
  const hidden: Record<string, string> = { ".signal": encoded };

  const run = (raw: string): Line[] => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ");
    switch ((cmd || "").toLowerCase()) {
      case "":
        return [];
      case "help":
        return [{ kind: "out", text: "whoami · projects · open <slug> · skills · contact · resume · ls [-a] · cat <file> · decode <base64> · theme [dark|light] · recruiter [on|off] · clear · exit" }];
      case "whoami":
        return [{ kind: "out", text: `${meta.name} — ${plain(meta.currentRole)}. ${plain(meta.headlinePlain)}` }];
      case "projects":
        return [...projects].sort((a, b) => a.order - b.order).map((p) => ({ kind: "out" as const, text: `${p.slug.padEnd(24)} ${plain(p.tagline)}` }));
      case "open": {
        const p = projects.find((x) => x.slug === arg);
        if (!p) return [{ kind: "err", text: `open: no such project "${arg}"` }];
        setOpen(false);
        router.push(`/projects/${p.slug}`);
        return [{ kind: "out", text: `opening ${p.slug}…` }];
      }
      case "skills":
        return skills.map((g) => ({ kind: "out" as const, text: `${g.category}: ${g.items.map((i) => i.name).join(", ")}` }));
      case "contact":
        setOpen(false);
        setTimeout(() => scrollToTarget("#contact"), 60);
        return [{ kind: "out", text: meta.email }];
      case "resume":
        window.open(meta.resumeUrl, "_blank", "noopener");
        return [{ kind: "out", text: "opening resume…" }];
      case "ls":
        return [{ kind: "out", text: [...Object.keys(files), ...(args.includes("-a") || args.includes("-la") ? Object.keys(hidden) : [])].join("  ") }];
      case "cat": {
        const f = files[arg] ?? hidden[arg];
        if (f === undefined) return [{ kind: "err", text: `cat: ${arg || "?"}: No such file` }];
        return f.split("\n").map((t) => ({ kind: "out" as const, text: t }));
      }
      case "decode":
        try {
          const d = atob(arg);
          return [{ kind: "out", text: d === terminal.flag ? `${d}  ✓ nice. You found the signal — mention it when you email.` : d }];
        } catch {
          return [{ kind: "err", text: "decode: not valid base64" }];
        }
      case "sudo":
        return [{ kind: "err", text: "nice try. this incident will be reported." }];
      case "theme": {
        const t = arg === "light" || arg === "dark" ? arg : theme === "dark" ? "light" : "dark";
        setTheme(t);
        return [{ kind: "out", text: `lights ${t === "light" ? "on" : "off"}` }];
      }
      case "recruiter": {
        const on = arg ? arg === "on" : !recruiter;
        setRecruiter(on);
        return [{ kind: "out", text: `recruiter mode ${on ? "on — effects off" : "off"}` }];
      }
      case "hint":
        return [{ kind: "out", text: terminal.hint }];
      case "clear":
        setLines([]);
        return [];
      case "exit":
        setOpen(false);
        return [];
      default:
        return [{ kind: "err", text: `${cmd}: command not found. try "help"` }];
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Terminal"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === dialog.current && setOpen(false)}
      className="m-auto w-[min(720px,92vw)] overflow-hidden rounded-[var(--radius-card)] border border-[var(--line-2)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-[var(--shadow-card)] backdrop:bg-[color-mix(in_srgb,var(--black)_72%,transparent)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-2">
        <span className="font-[family-name:var(--font-mono)] text-[12px] text-[var(--text-muted)]">~/signal — zsh</span>
        <button type="button" className="label min-h-8 rounded-[4px] border border-[var(--line-2)] px-2 text-[var(--text-muted)] transition-colors hover:text-[var(--text)]" onClick={() => setOpen(false)}>
          Esc
        </button>
      </div>
      <div ref={out} className="h-[min(50vh,380px)] overflow-y-auto px-4 py-3 font-[family-name:var(--font-mono)] text-[13px] leading-6" data-lenis-prevent>
        {lines.map((l, i) => (
          <div key={i} className={l.kind === "err" ? "text-[var(--text-muted)]" : l.kind === "in" ? "text-[var(--text)]" : "text-[var(--text-muted)]"}>
            {l.kind === "in" ? <span className="text-[var(--text-faint)]">$ </span> : null}
            <span className="whitespace-pre-wrap break-words">{l.text}</span>
          </div>
        ))}
      </div>
      <form
        className="flex items-center gap-2 border-t border-[var(--line)] px-4 py-3 font-[family-name:var(--font-mono)] text-[13px]"
        onSubmit={(e) => {
          e.preventDefault();
          const res = run(value);
          if (value.trim().toLowerCase() !== "clear") setLines((ls) => [...ls, { kind: "in", text: value }, ...res]);
          if (value.trim()) setHist((h) => [value, ...h].slice(0, 50));
          setHIdx(-1);
          setValue("");
        }}
      >
        <label htmlFor="term-in" className="text-[var(--text-faint)]">$</label>
        <input
          id="term-in"
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              const i = Math.min(hist.length - 1, hIdx + 1);
              if (hist[i] !== undefined) {
                setHIdx(i);
                setValue(hist[i]);
              }
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              const i = hIdx - 1;
              setHIdx(Math.max(-1, i));
              setValue(i >= 0 ? hist[i] : "");
            }
          }}
          autoComplete="off"
          spellCheck={false}
          className="flex-1 bg-transparent text-[var(--text)] outline-none"
          aria-label="Terminal command"
        />
      </form>
    </dialog>
  );
}
