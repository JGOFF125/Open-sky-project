import { SiteHeader } from "@/components/site-header";
import { AuthProvider } from "@/components/auth-provider";
import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import localFont from "next/font/local";
import "./globals.css";
import "./observatory.css";
import "./interior.css";
import "./night-sky.css";

const displayFont = localFont({
  src: "./fonts/space-grotesk-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-display",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata = {
  icons: { icon: { url: "/opensky-os.svg", type: "image/svg+xml" } },
  title: {
    default: "OpenSky — Launch Tracker & Telescope Explorer",
    template: "%s | OpenSky",
  },
  description:
    "Explore rocket launches, discover public astronomy resources, and build your own observing story.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={displayFont.variable}>
        <AuthProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <footer className="shell footer">
            <Link className="footer-brand" href="/" aria-label="OpenSky home">
              <BrandMark />
              <BrandWordmark />
            </Link>
            <nav aria-label="Footer navigation">
              <Link href="/launches">Launches</Link>
              <Link href="/explore">Telescopes</Link>
              <Link href="/observatory">Observatory</Link>
              <Link href="/journal">Journal</Link>
              <Link href="/saved">Saved items</Link>
            </nav>
            <div className="footer-credit">
              <a href="https://thespacedevs.com/llapi" target="_blank" rel="noreferrer">
                Launch data by The Space Devs ↗
              </a>
              <a className="footer-contact" href="https://github.com/JGOFF125" target="_blank" rel="noreferrer">
                Contact us ↗
              </a>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}