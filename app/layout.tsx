import type { Metadata } from "next";
import "@fontsource/ubuntu/latin-300.css";
import "@fontsource/ubuntu/latin-400.css";
import "@fontsource/ubuntu/latin-500.css";
import "@fontsource/ubuntu/latin-700.css";
import "./globals.css";
import SiteHeader from "./components/site-header";
import SiteFooter from "./components/site-footer";
import { APP_VERSION } from "./version";

export const metadata: Metadata = {
  title: "The River Café | Home",
  description: "Al fresco, all-day dining at The River Café in Karura Forest, Nairobi, Kenya.",
  robots: { index: false, follow: false },
  icons: { icon: "/images/logo.png" },
  other: { "application-version": APP_VERSION },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body data-app-version={APP_VERSION}>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteHeader />
        <div className="site-content">
          <main id="main-content" tabIndex={-1}>{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
