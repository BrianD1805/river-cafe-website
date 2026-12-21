import type { Metadata } from "next";
import "./admin.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "The River Café | Administration", robots: { index: false, follow: false } };
export default function AdminLayout({children}:{children:React.ReactNode}) {
  return <div className="rc-admin-root">{children}</div>;
}
