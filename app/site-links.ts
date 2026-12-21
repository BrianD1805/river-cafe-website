// Until each page is migrated, visitors can still reach the published content.
// Move a path into migratedPaths only when the corresponding new page is ready.
export const LIVE_SITE = "https://www.therivercafekenya.com";
const migratedPaths = new Set(["/"]);

export function siteHref(path: string): string {
  const pathname = path.split("#")[0];
  return migratedPaths.has(pathname) ? path : `${LIVE_SITE}${path}`;
}

export const navigation = [
  { name: "Home", path: "/" },
  { name: "Menu", path: "/menu" },
  { name: "Gallery", path: "/gallery" },
  { name: "Contact", path: "/contact" },
  { name: "Events", path: "/events" },
  { name: "Tea & Coffee", path: "/our-tea-and-coffee" },
  { name: "Friends Of Karura Forest", path: "/fkf" },
];

export const socials = [
  { name: "Facebook", href: "https://facebook.com/137115319636500", className: "facebook", mark: "f" },
  { name: "Instagram", href: "https://instagram.com/rivercafenairobi/", className: "instagram", mark: "" },
  { name: "Tripadvisor", href: "https://tripadvisor.com/Restaurant_Review-g294207-d10806639-Reviews-The_River_Cafe_Karura-Nairobi.html", className: "tripadvisor", mark: "TA" },
];

export const menuHighlights = [
  { title: "All-Day Breakfast", path: "/menu#Breakfast", image: "/images/breakfast.jpeg", alt: "Pancakes served with berries and syrup at The River Café" },
  { title: "Lunch", path: "/menu#Lunch", image: "/images/lunch.jpeg", alt: "A plated lunch at The River Café" },
  { title: "Beverages", path: "/menu#Drinks", image: "/images/beverages.jpg", alt: "Freshly made coffee at The River Café" },
];

export const events = [
  { title: "Catering", description: "We cater for events between 25 and 150 people seated.", path: "/private-function", image: "/images/catering.jpg", alt: "Catering at The River Café" },
  { title: "Cocktail", description: "Standing cocktail event up to 450 people.", path: "/private-cocktail-function", image: "/images/cocktail.jpg", alt: "Cocktail event at The River Café" },
  { title: "À la carte", description: "À la carte 80 maximum.", path: "/newpage", image: "/images/a-la-carte.jpg", alt: "À la carte event at The River Café" },
];
