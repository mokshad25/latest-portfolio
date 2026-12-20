"use client";

import { useSite } from "@/components/SiteProvider";
import { AsciiField } from "@/components/ui/ascii-field";

/**
 * The landing's backdrop. Dark (the default): the wallpaper photo, dimmed so the line reads over its bright
 * folds and feathered at every edge into the page's black, so the landing runs into the rest of the site
 * without a seam. Light: the wallpaper is a dark photo and would sink dark ink, so the ASCII field stays.
 */
export function LandingWallpaper() {
  const { theme } = useSite();
  if (theme === "light") return <AsciiField />;
  return (
    <div className="landing-wall absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed backdrop, sized by CSS */}
      <img src="/landing/wallpaper.webp" alt="" className="landing-wall-img absolute inset-0 size-full object-cover" fetchPriority="high" />
      <div className="landing-wall-shade absolute inset-0" />
      <style>{`
        .landing-wall-img { filter: grayscale(0.25) brightness(0.8); animation: landing-wall-in 1.6s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        .landing-wall-shade {
          background:
            radial-gradient(ellipse 70% 60% at 50% 48%, color-mix(in srgb, var(--bg) 42%, transparent), transparent 75%),
            linear-gradient(to bottom, color-mix(in srgb, var(--bg) 55%, transparent) 0%, transparent 22%, transparent 55%, var(--bg) 100%),
            linear-gradient(to right, color-mix(in srgb, var(--bg) 45%, transparent), transparent 20%, transparent 80%, color-mix(in srgb, var(--bg) 45%, transparent));
        }
        @keyframes landing-wall-in { from { opacity: 0; transform: scale(1.06); } }
      `}</style>
    </div>
  );
}

export default LandingWallpaper;
