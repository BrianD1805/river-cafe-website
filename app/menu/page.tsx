import type { Metadata } from "next";
import MenuBrowser from "./menu-browser";
import { menu } from "./menu-data";
import "@fontsource/dancing-script/latin-400.css";
import "./menu.css";

export const metadata: Metadata = {
  title: "The River Café | Menu",
  description: "Explore The River Café's weekly specials, all-day breakfast, lunch, teas, coffee and beverages in Karura Forest, Nairobi.",
};

export default function MenuPage() {
  return <MenuBrowser data={menu} />;
}
