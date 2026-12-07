import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/site";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LANG_SCRIPT, THEME_SCRIPT } from "@/lib/boot-scripts";
import { FooterNote } from "@/components/FooterNote";
import { LanguageToggle, T } from "@/lib/i18n";
import "./globals.css";

// Self-hosted (from @fontsource), so builds never depend on reaching Google Fonts.
const display = localFont({
  variable: "--font-space-grotesk",
  src: [{ path: "../../node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2", weight: "700" }],
  display: "swap",
});
const sans = localFont({
  variable: "--font-inter",
  src: [
    { path: "../../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2", weight: "600" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "InteractUp, reimagined", template: "%s · InteractUp, reimagined" },
  description: "One community, four doors: InteractUp programmes for students, colleges, brands and clubs. A concept redesign.",
  // A concept, not the official site: keep it out of search results so nobody mistakes it for interactup.in.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* A fixed, local script (no user input) that sets the theme before first paint */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + LANG_SCRIPT }} />
      </head>
      <body className={`${display.variable} ${sans.variable} font-sans antialiased`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn">
          <T>Skip to content</T>
        </a>
        <header className="border-b-2 border-ink">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
            <Link href="/" className="font-display text-lg font-bold">
              InteractUp<span className="text-muted">, reimagined</span>
            </Link>
            <nav aria-label="Main" className="-ml-2.5">
              <ul className="flex flex-wrap gap-x-1 text-sm font-semibold whitespace-nowrap">
                {[
                  ["/circle", "Find your circle"],
                  ["/programmes", "Programmes"],
                  ["/events", "Events"],
                  ["/partner", "Partner"],
                  ["/about", "About"],
                  ["/shortlist", "★ Shortlist"],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-11 items-center rounded-full px-2.5 underline-offset-4 hover:underline">
                      <T>{label}</T>
                    </Link>
                  </li>
                ))}
                <li>
                  <ThemeToggle />
                </li>
                <li>
                  <LanguageToggle />
                </li>
              </ul>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="mt-16 border-t-2 border-ink">
          <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-muted">
            <FooterNote />
          </div>
        </footer>
      </body>
    </html>
  );
}
