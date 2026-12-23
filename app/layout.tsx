import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { portfolio } from "@/content/portfolio";
import { RESUME_URL, SITE_URL } from "@/lib/site";
import { archivo, sometype } from "./fonts";
import { Nav } from "@/components/Nav";
import { SiteProvider } from "@/components/SiteProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SiteFooter } from "@/components/footer/SiteFooter";
import "./globals.css";

const { meta } = portfolio;
const title = `${meta.name}: AI and backend engineer`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${meta.name}` },
  description: meta.description,
  alternates: { canonical: "./" },
  openGraph: { title, description: meta.description, url: "./", siteName: meta.name, type: "website" },
  twitter: { card: "summary_large_image", title, description: meta.description },
};

export const viewport: Viewport = { themeColor: "#eef2f0" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${sometype.variable}`}>
      <head>
        {/* set before first paint: entrances and the opening only exist when JS does */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js=''" }} />
      </head>
      <body>
        <SiteProvider>
          <SmoothScroll />
          <Nav name={meta.name} resume={RESUME_URL} />
          <main id="main">{children}</main>
          <SiteFooter />
        </SiteProvider>
        <Analytics />
      </body>
    </html>
  );
}
