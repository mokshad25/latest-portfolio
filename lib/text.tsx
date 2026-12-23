import { Fragment, type ReactNode } from "react";

const MARK = /\[(TBD|confirm)[^\]]*\]/gi;

/** Review markers show as dashed badges in development only; production builds strip them. */
export const SHOW_MARKS = process.env.NODE_ENV !== "production";

/** A value that is only a placeholder: empty once markers go, or one that opens with "[TBD". */
export function isPlaceholder(s?: string) {
  return !s || !plain(s) || /^\s*\[TBD/i.test(s);
}

/** Keep an item unless it is a placeholder and markers are hidden. */
export function keep(s?: string) {
  return SHOW_MARKS || !isPlaceholder(s);
}

/** True when a link value is a real URL rather than a "[TBD]" placeholder. */
export function isReal(url?: string): url is string {
  return !!url && !url.trim().startsWith("[");
}

/** Plain text with review markers removed (for alt text, metadata, canvas). */
export function plain(s: string) {
  return s.replace(MARK, "").replace(/\s{2,}/g, " ").replace(/\s+([.,;:])/g, "$1").trim();
}

/** Renders a string, turning "[TBD …]" / "[confirm]" markers into dashed badges. */
export function Rich({ children }: { children: string }): ReactNode {
  if (!SHOW_MARKS) return plain(children);
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(MARK.source, "gi");
  let i = 0;
  while ((m = re.exec(children))) {
    if (m.index > last) parts.push(<Fragment key={i++}>{children.slice(last, m.index)}</Fragment>);
    parts.push(
      <span key={i++} className="tbd" title="Placeholder: fill in content/portfolio.ts">
        {m[0].slice(1, -1)}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < children.length) parts.push(<Fragment key={i++}>{children.slice(last)}</Fragment>);
  return <>{parts}</>;
}

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
