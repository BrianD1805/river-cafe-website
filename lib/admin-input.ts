import { allergenLabels, dietaryLabels } from "../app/menu/food-info";

export function field(form: FormData, key: string) { return String(form.get(key) ?? "").trim(); }
export function safeId(value: string) { return /^[a-zA-Z0-9_-]{1,160}$/.test(value); }
export function uuid(value: string) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value); }
export function orderNumber(value: string) {
  if (!/^\d{1,5}$/.test(value)) return null;
  return Number(value);
}
export function parseItem(form: FormData) {
  const name=field(form,"name"), description=field(form,"description"), ingredients=field(form,"ingredients");
  const prices=field(form,"prices").split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const sort_order=orderNumber(field(form,"sort_order"));
  const allergens=[...new Set(form.getAll("allergens").map(String))];
  const may_contain_allergens=[...new Set(form.getAll("may_contain_allergens").map(String))];
  const dietary_tags=[...new Set(form.getAll("dietary_tags").map(String))];
  if (!name || name.length>250 || description.length>4000 || ingredients.length>4000 || prices.length>20 || prices.some(p=>p.length>150) || sort_order===null) {
    return {error:"Enter a name, valid display order (0–99999), and shorter descriptions/price lines."} as const;
  }
  if (allergens.some(v=>!Object.hasOwn(allergenLabels,v))||may_contain_allergens.some(v=>!Object.hasOwn(allergenLabels,v))||dietary_tags.some(v=>!Object.hasOwn(dietaryLabels,v))) {
    return {error:"An invalid food-information option was supplied."} as const;
  }
  if (allergens.some(a=>may_contain_allergens.includes(a))) return {error:"An allergen cannot be both Contains and May contain."} as const;
  if ((dietary_tags.includes("glutenFree")&&allergens.includes("cerealsContainingGluten"))||(dietary_tags.includes("dairyFree")&&allergens.includes("milk"))||
      (dietary_tags.includes("vegan")&&allergens.some(a=>["milk","eggs","fish","crustaceans","molluscs"].includes(a)))||
      (dietary_tags.includes("vegetarian")&&allergens.some(a=>["fish","crustaceans","molluscs"].includes(a)))) {
    return {error:"Dietary information conflicts with a declared ingredient allergen. Review it with the kitchen."} as const;
  }
  const hasFlags=Boolean(allergens.length||may_contain_allergens.length||dietary_tags.length);
  if (hasFlags && form.get("reviewed")!=="on") return {error:"Confirm the kitchen has verified the selected food information before saving."} as const;
  return {value:{name,description,ingredients,prices,sort_order,active:form.get("active")==="on",
      allergens:hasFlags?allergens:null,may_contain_allergens:hasFlags?may_contain_allergens:null,dietary_tags:hasFlags?dietary_tags:null,
      food_reviewed_at:hasFlags?new Date().toISOString():null}} as const;
}
