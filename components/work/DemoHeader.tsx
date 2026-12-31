"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { DemoVideo } from "@/content/types";
import { pauseLenis, resumeLenis } from "@/lib/lenis";
import { useSite } from "../SiteProvider";
import s from "./work.module.css";

const OpenDemo = createContext<() => void>(() => {});

export function DemoButton() {
  const open = useContext(OpenDemo);
  return (
    <button type="button" className="key key--primary" onClick={open}>
      Watch the demo
    </button>
  );
}

/** A project header with its demo playing silently behind it. Clicking the picture brings the full recording to the front. */
export function DemoHeader({ video, title, children }: { video: DemoVideo; title: string; children: ReactNode }) {
  const { motionOff } = useSite();
  const [open, setOpen] = useState(false);
  const loop = useRef<HTMLVideoElement>(null);
  const full = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // The loop rests while the full recording is in front, and never starts with reduced motion.
  useEffect(() => {
    const v = loop.current;
    if (!v) return;
    if (motionOff || open) v.pause();
    else v.play().catch(() => {}); // autoplay refused: the poster stays
  }, [motionOff, open]);

  useEffect(() => {
    if (!open) return;
    pauseLenis("demo");
    return () => resumeLenis("demo");
  }, [open]);

  const show = () => {
    dialog.current?.showModal();
    setOpen(true);
    full.current?.play().catch(() => {});
  };
  const onClose = () => {
    full.current?.pause();
    setOpen(false);
  };

  return (
    <OpenDemo.Provider value={show}>
      <div className={s.demo}>
        <div className={s.demoBack}>
          <video ref={loop} src={video.loop} poster={video.poster} muted loop playsInline preload="none" aria-hidden tabIndex={-1} />
          {/* pointer shortcut only: the visible "Watch the demo" button does the same for keyboards */}
          <button type="button" onClick={show} tabIndex={-1} aria-hidden />
        </div>
        <div className={s.demoFront}>{children}</div>
      </div>
      <dialog
        ref={dialog}
        className={s.demoDialog}
        aria-label={`${title} demo`}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <button type="button" className="key key--sm" onClick={() => dialog.current?.close()}>
          Close
        </button>
        <video ref={full} src={video.src} width={1920} height={1080} controls muted playsInline preload="none" aria-label={video.description} />
      </dialog>
    </OpenDemo.Provider>
  );
}
