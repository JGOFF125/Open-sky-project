import { SiteHeader } from "@/components/site-header";
import { AuthProvider } from "@/components/auth-provider";
import Link from "next/link";
import "./globals.css";
import "./observatory.css";

export const metadata = {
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
      <body>
        <AuthProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <footer className="shell footer">
            <Link className="footer-brand" href="/">
              opensky.
            </Link>
            <div>
              <Link href="/explore/deep-space">Deep space</Link>
              <Link href="/journal">Journal</Link>
              <a
                href="https://thespacedevs.com/llapi"
                target="_blank"
                rel="noreferrer"
              >
                Launch data by The Space Devs ↗
              </a>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}