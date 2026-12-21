import menuData from "./menu-data.json";

// The page consumes this data contract; a future Supabase loader can return
// the same shape without changing the public menu components.
export type MenuItem = {
  id: string;
  name: string;
  description: string;
  prices: string[];
};
export type MenuCategory = {
  id: string;
  title: string;
  items: MenuItem[];
};
export type MenuGroup = {
  id: string;
  title: string;
  navLabel: string;
  image: string | null;
  categories: MenuCategory[];
};
export type MenuData = {
  source: string;
  capturedOn: string;
  currency: string;
  notes: { pricing: string; payment: string; dailySpecials: string };
  specials: { validFrom: string; validTo: string; categories: MenuCategory[] };
  groups: MenuGroup[];
};

export const menu: MenuData = menuData;
