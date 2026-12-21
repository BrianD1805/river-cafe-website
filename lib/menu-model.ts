import type { MenuItem } from "../app/menu/menu-data";
import type { Allergen, DietaryTag } from "../app/menu/food-info";
import { allergenLabels, dietaryLabels } from "../app/menu/food-info";

export const specialCategories = [
  { id: "special-breakfast", title: "Breakfast" },
  { id: "special-soup-starters", title: "Soup & Starters" },
  { id: "special-light-lunch-main-course", title: "Light lunch & Main course" },
  { id: "special-dessert", title: "Dessert" },
] as const;

export type ItemRow = {
  id: string; name: string; description: string; ingredients: string;
  source_description: string; prices: string[]; allergens: Allergen[] | null;
  may_contain_allergens: Allergen[] | null; dietary_tags: DietaryTag[] | null;
  food_reviewed_at: string | null; sort_order: number; active: boolean;
  category_id: string; week_id?: string; updated_at: string;
};
export type CategoryRow = { id: string; section_id: string; title: string; sort_order: number; active: boolean };
export type SectionRow = { id: string; title: string; nav_label: string; image: string | null; sort_order: number; active: boolean };
export type WeekRow = { id: string; valid_from: string; valid_to: string; status: "draft" | "published" | "archived"; created_at: string };

export const itemFields = "id,name,description,ingredients,source_description,prices,allergens,may_contain_allergens,dietary_tags,food_reviewed_at,sort_order,active,category_id,updated_at";
export const ordered = <T extends {sort_order: number;id: string}>(items: T[]) => [...items].sort((a,b)=>a.sort_order-b.sort_order || a.id.localeCompare(b.id));

export function toMenuItem(row: ItemRow): MenuItem {
  // Only surface reviewed, recognised tags. Never infer them from source text.
  const reviewed = Boolean(row.food_reviewed_at);
  return {
    id: row.id, name: row.name, description: row.description, ingredients: row.ingredients,
    sourceDescription: row.source_description, prices: row.prices,
    allergens: reviewed ? row.allergens?.filter(v => Object.hasOwn(allergenLabels,v)) ?? null : null,
    mayContainAllergens: reviewed ? row.may_contain_allergens?.filter(v => Object.hasOwn(allergenLabels,v)) ?? null : null,
    dietaryTags: reviewed ? row.dietary_tags?.filter(v => Object.hasOwn(dietaryLabels,v)) ?? null : null,
  };
}

export function nairobiDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = (type: string) => parts.find(p=>p.type===type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === value;
}

export function validWeek(from: string, to: string) {
  return isValidDate(from)&&isValidDate(to)&&from<=to&&
    (Date.parse(to)-Date.parse(from))/86400000<=31;
}
