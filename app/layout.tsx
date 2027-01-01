import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { portfolio } from "@/content/portfolio";
import { plain } from "@/lib/text";
import { palette } from "@/lib/palette";
import { fontVariables } from "./fonts";
import { SiteProvider, bootScript } from "@/components/SiteProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Nav } from "@/components/Nav";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { Terminal } from "@/components/Terminal";
import { ShatterLayer } from "@/components/GlassShatter";
import "./globals.css";

const { meta } = portfolio;

// Vercel sets its production domain at build time; elsewhere, use the one in content/portfolio.ts.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = vercelHost ? `https://${vercelHost}` : meta.siteUrl;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${meta.name}: ${plain(meta.headlinePlain)}`, template: `%s | ${meta.name}` },
  description: plain(meta.description),
  openGraph: {
    title: `${meta.name}: AI/ML engineer`,
    description: plain(meta.description),
    url: siteUrl,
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
      className={fontVariables}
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
