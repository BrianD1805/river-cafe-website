import "server-only";
import { menu, type MenuData } from "../app/menu/menu-data";
import { createPublicClient } from "./supabase/server";
import { itemFields, nairobiDate, ordered, specialCategories, toMenuItem, type CategoryRow, type ItemRow, type SectionRow, type WeekRow } from "./menu-model";

export async function getPublicMenu(): Promise<{data: MenuData | null; mode: "database" | "snapshot" | "unavailable"}> {
  try {
    const client = createPublicClient();
    if (!client) {
      // Before Supabase is configured the preview still works. Do not promote
      // a previously captured week after its stated Nairobi validity dates.
      const today = nairobiDate();
      return { mode: "snapshot", data: { ...menu, specials: menu.specials && today >= menu.specials.validFrom && today <= menu.specials.validTo ? menu.specials : null } };
    }
    const [regular, weekly] = await Promise.all([
      client.from("rc_menu_sections").select(`id,title,nav_label,image,sort_order,active,categories:rc_menu_categories(id,section_id,title,sort_order,active,items:rc_menu_items(${itemFields}))`),
      client.from("rc_special_weeks").select(`id,valid_from,valid_to,status,created_at,items:rc_special_items(${itemFields})`).maybeSingle(),
    ]);
    if (regular.error || weekly.error || !regular.data) throw new Error("Menu query failed");
    type NestedSection = SectionRow & {categories: (CategoryRow & {items: ItemRow[]})[]};
    const groups = ordered(regular.data as unknown as NestedSection[]).map(group=>({
      id: group.id, title: group.title, navLabel: group.nav_label, image: group.image,
      categories: ordered(group.categories).map(cat=>({
        id: cat.id, title: cat.title, items: ordered(cat.items).map(toMenuItem),
      })).filter(cat=>cat.items.length>0),
    }));
    const week = weekly.data as unknown as (WeekRow & {items: ItemRow[]}) | null;
    const specials = week && week.items.length ? {
      validFrom: week.valid_from, validTo: week.valid_to,
      categories: specialCategories.map(cat=>({id: cat.id, title: cat.title, items: ordered(week.items.filter(i=>i.category_id===cat.id)).map(toMenuItem)})).filter(c=>c.items.length>0),
    } : null;
    return {mode:"database", data:{...menu, groups, specials}};
  } catch {
    // Do not silently display old prices or expired specials after connecting.
    return {mode:"unavailable",data:null};
  }
}
