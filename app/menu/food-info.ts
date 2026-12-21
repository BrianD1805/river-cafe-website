// Only populate these values following recipe and kitchen review.
// These are selectable labels, not inferred claims about a dish.
export const dietaryLabels = {
  vegetarian: { symbol: "V", label: "Vegetarian" },
  vegan: { symbol: "VG", label: "Vegan" },
  glutenFree: { symbol: "GF", label: "Gluten-free" },
  dairyFree: { symbol: "DF", label: "Dairy-free" },
  halal: { symbol: "H", label: "Halal" },
} as const;

export const allergenLabels = {
  cerealsContainingGluten: "Cereals containing gluten",
  crustaceans: "Crustaceans",
  eggs: "Eggs",
  fish: "Fish",
  peanuts: "Peanuts",
  soybeans: "Soya",
  milk: "Milk",
  treeNuts: "Tree nuts",
  celery: "Celery",
  mustard: "Mustard",
  sesame: "Sesame",
  sulphites: "Sulphites",
  lupin: "Lupin",
  molluscs: "Molluscs",
} as const;

export type DietaryTag = keyof typeof dietaryLabels;
export type Allergen = keyof typeof allergenLabels;
