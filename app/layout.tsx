import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The River Café | Development preview",
  description: "Development preview of The River Café website.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-GB"><body>{children}</body></html>;
}

