import type { Metadata } from "next";
import MenuBrowser from "./menu-browser";
import { getPublicMenu } from "../../lib/public-menu";
import "@fontsource/dancing-script/latin-400.css";
import "./menu.css";

export const metadata: Metadata = {
  title: "The River Café | Menu",
  description: "Explore The River Café's weekly specials, all-day breakfast, lunch, teas, coffee and beverages in Karura Forest, Nairobi.",
};

export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const { data } = await getPublicMenu();
  if (!data) return (
    <section className="rc-menu-container rc-menu-content">
      <h1>Menu</h1><p>The menu is temporarily unavailable. Please contact The River Café for current dishes and prices.</p>
      <a href="/contact">Contact Us</a>
    </section>
  );
  return <MenuBrowser data={data} />;
}
