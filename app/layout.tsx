import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { portfolio } from "@/content/portfolio";
import { plain } from "@/lib/text";
import { palette } from "@/lib/palette";
import { body, display, loader, mono } from "./fonts";
import { SiteProvider, bootScript } from "@/components/SiteProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Terminal } from "@/components/Terminal";
import { ShatterLayer } from "@/components/GlassShatter";
import "./globals.css";

const { meta } = portfolio;

export const metadata: Metadata = {
  metadataBase: new URL(meta.siteUrl),
  title: { default: `${meta.name} — ${plain(meta.headlinePlain)}`, template: `%s — ${meta.name}` },
  description: plain(meta.description),
  openGraph: {
    title: `${meta.name} — AI/ML engineer`,
    description: plain(meta.description),
    url: meta.siteUrl,
    siteName: meta.name,
    type: "website",
  },
  twitter: { card: "summary_large_image", title: `${meta.name} — AI/ML engineer`, description: plain(meta.description) },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: palette.charcoal900 },
    { media: "(prefers-color-scheme: light)", color: palette.grey50 },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} ${loader.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{`#intro-cover{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <SiteProvider>
          <SmoothScroll />
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <Terminal />
          <ShatterLayer />
        </SiteProvider>
        <Analytics />
      </body>
    </html>
  );
}
