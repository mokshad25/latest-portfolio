import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { portfolio } from "@/content/portfolio";
import { plain } from "@/lib/text";
import { palette } from "@/lib/palette";
import { body, chalk, display, instrumentSerif, loader, mono } from "./fonts";
import { SiteProvider, bootScript } from "@/components/SiteProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { Terminal } from "@/components/Terminal";
import { ShatterLayer } from "@/components/GlassShatter";
import "./globals.css";

const { meta } = portfolio;

export const metadata: Metadata = {
  metadataBase: new URL(meta.siteUrl),
  title: { default: `${meta.name}: ${plain(meta.headlinePlain)}`, template: `%s | ${meta.name}` },
  description: plain(meta.description),
  openGraph: {
    title: `${meta.name}: AI/ML engineer`,
    description: plain(meta.description),
    url: meta.siteUrl,
    siteName: meta.name,
    type: "website",
  },
  twitter: { card: "summary_large_image", title: `${meta.name}: AI/ML engineer`, description: plain(meta.description) },
};

export const viewport: Viewport = {
  themeColor: palette.void,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} ${loader.variable} ${chalk.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <SiteProvider>
          <Suspense fallback={null}>
            <SmoothScroll />
          </Suspense>
          <Nav />
          <main id="main">{children}</main>
          <SiteFooter />
          <Terminal />
          <ShatterLayer />
        </SiteProvider>
        <Analytics />
      </body>
    </html>
  );
}
