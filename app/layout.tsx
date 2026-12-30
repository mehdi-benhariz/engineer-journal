import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Newsreader } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { ReadingProgress } from "@/components/reading-progress";
import { ThemeScript } from "@/components/theme-toggle";
import { site, siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });
const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-newsreader",
});
/** Loaded only on pages that use italics. It is as heavy as the upright face. */
const newsreaderItalic = Newsreader({
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz"],
  variable: "--font-newsreader-italic",
  preload: false,
});
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.seo.title, template: `%s | ${site.name}` },
  description: site.seo.description,
  applicationName: site.name,
  authors: [{ name: site.author.name, url: site.author.website }],
  creator: site.author.name,
  // Allows large image, full text and video previews in results and Discover.
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      // ThemeScript sets data-theme before React hydrates.
      suppressHydrationWarning
      className={`${archivo.variable} ${newsreader.variable} ${newsreaderItalic.variable} ${jetbrains.variable}`}
    >
      <body>
        <ThemeScript />
        <a
          href="#content"
          className="label fixed top-3 left-3 z-50 -translate-y-20 rounded-sm bg-brass px-5 py-3 text-on-brass focus:translate-y-0"
        >
          Skip to content
        </a>
        <ReadingProgress />
        <Masthead />
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
