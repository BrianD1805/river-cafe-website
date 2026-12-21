import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const data = JSON.parse(read("app/menu/menu-data.json"));
const regular = data.groups.flatMap(group => group.categories.flatMap(category => category.items));
const specials = data.specials.categories.flatMap(category => category.items);

test("every published regular section and category is preserved", () => {
  assert.deepEqual(data.groups.map(group => group.id), ["Breakfast", "Lunch", "Drinks", "AlcoholicBeverages", "Cigarettes"]);
  assert.deepEqual(data.groups.map(group => group.categories.length), [1, 12, 10, 12, 1]);
  assert.deepEqual(data.groups.map(group => group.categories.reduce((count, cat) => count + cat.items.length, 0)), [6, 62, 97, 95, 3]);
  assert.equal(regular.length, 263);
  assert.equal(data.currency, "KES");
  assert.match(data.notes.pricing, /service charge 4%/);
  assert.match(data.notes.payment, /Visa, Mastercard, Amex, mpesa and cash/);
  assert.match(data.notes.dailySpecials, /fresh, seasonal, Kenyan ingredients/);
});

test("eight source weekly specials have their published dated validity and prices", () => {
  assert.equal(data.specials.validFrom, "2026-12-19");
  assert.equal(data.specials.validTo, "2026-12-25");
  assert.deepEqual(data.specials.categories.map(category => category.title), ["Breakfast", "Soup & Starters", "Light lunch & Main course", "Dessert"]);
  assert.deepEqual(specials.map(item => item.name), [
    "Egg Benedict, avocado on Hash Brown (V)", "Roasted Tomato & Basil Soup",
    "Gnocchi with Pesto & Bacon", "Satay Chicken Wrap", "Aubergine & Halloumi Curry",
    "Caramelized Onion, Smashed Burger Quesadilla", "Grilled Ribeye Steak", "Sticky Toffee Pudding",
  ]);
  assert.deepEqual(specials.map(item => item.prices[0]), ["1,500/-", "750/-", "1,700/-", "1,600/-", "1,400/-", "1,650/-", "3,700/-", "900/-"]);
});

test("stable IDs and unaltered source price text support future migration", () => {
  const items = [...regular, ...specials];
  assert.equal(new Set(items.map(item => item.id)).size, items.length);
  assert.ok(items.every(item => item.name && typeof item.description === "string" && Array.isArray(item.prices)));
  const eggs = regular.find(item => item.name === "Eggs Benedict");
  assert.deepEqual(eggs.prices, []);
  assert.match(eggs.description, /Smoked salmon 2,000\/-/);
  assert.match(eggs.description, /Eggs Florentine 1,100\/-/);
  assert.match(eggs.description, /Bacon 1,500\/-/);
  assert.deepEqual(regular.find(item => item.name === "Chicken nugget tempura & chips").prices, []);
  assert.deepEqual(regular.find(item => item.name === "Bottega Vinai Carbs (Italy)").prices, ["5,000"]);
});

test("the menu page uses the typed dataset, section shortcuts and local photos", () => {
  assert.match(read("app/menu/page.tsx"), /<MenuBrowser data=\{data\}/);
  assert.match(read("app/menu/menu-browser.tsx"), /WeeklySpecials/);
  assert.match(read("app/menu/menu-browser.tsx"), /id="Beverages"/);
  assert.match(read("app/menu/menu-browser.tsx"), /type="search"/);
  assert.doesNotMatch(read("app/menu/page.tsx"), /ComingSoon/);
  for (const group of data.groups.filter(group => group.image)) {
    assert.ok(existsSync(new URL(`../public${group.image}`, import.meta.url)));
  }
  assert.match(read("app/menu/weekly-specials.tsx"), /Valid/);
});

test("ingredient, description and food-information fields preserve existing text without inventing allergy claims", () => {
  const items = [...regular, ...specials];
  assert.equal(items.filter(item => item.ingredients).length, 90);
  for (const item of items) {
    assert.equal(typeof item.ingredients, "string");
    assert.equal(typeof item.sourceDescription, "string");
    assert.equal(item.allergens, null);
    assert.equal(item.mayContainAllergens, null);
    assert.equal(item.dietaryTags, null);
    if (item.ingredients && item.description) {
      assert.ok(item.sourceDescription.includes(item.ingredients) && item.sourceDescription.includes(item.description));
    } else {
      assert.equal(item.description || item.ingredients, item.sourceDescription);
    }
  }
  const cobb = regular.find(item => item.name === "Cobb Salad");
  assert.equal(cobb.description, "");
  assert.equal(cobb.ingredients, "Chicken, bacon, avocado, egg, tomatoes, blue cheese");
  assert.match(read("app/menu/menu-items.tsx"), /Listed ingredients:/);
  assert.match(read("app/menu/menu-items.tsx"), /May contain:/);
  assert.match(read("app/menu/food-info.ts"), /vegetarian/);
  assert.match(read("app/menu/food-info.ts"), /vegan/);
});

test("all five main regular sections are always visible; weekly specials stay visible", () => {
  const browser = read("app/menu/menu-browser.tsx");
  assert.match(browser, /<section id=\{group.id\}/);
  assert.match(browser, /rc-menu-group-divider/);
  assert.doesNotMatch(browser, /<details|<summary|HTMLDetailsElement|rc-menu-chevron/);
  assert.match(browser, /item.ingredients/);
  assert.match(browser, /<section key=\{category.id\}/);
  assert.match(browser, /id === "Beverages" \? "Drinks" : id/);
  const weekly = read("app/menu/weekly-specials.tsx");
  assert.match(weekly, /<section id="WeeklySpecials"/);
  assert.doesNotMatch(weekly, /<details|<summary/);
  assert.match(weekly, /rc-specials-divider/);
  assert.ok(browser.indexOf('aria-label="Prices and payment"') < browser.indexOf('<WeeklySpecials specials='));
  assert.equal((browser.match(/data.notes.pricing/g) || []).length, 1);
  assert.equal((browser.match(/data.notes.payment/g) || []).length, 1);
});
test("main section divider, uncropped centred photos and centred subcategory links", () => {
  const browser = read("app/menu/menu-browser.tsx");
  const group = browser.slice(browser.indexOf("function Group("), browser.indexOf("export default function MenuBrowser"));
  assert.match(group, /<header className="rc-menu-group-divider"/);
  assert.match(group, /<h2 id=\{.*-title.*\}>\{group.title\}/);
  assert.ok(group.indexOf("</header>") < group.indexOf("<Image"));
  assert.ok(group.indexOf("<Image") < group.indexOf('<nav className="rc-menu-category-nav"'));
  assert.match(group, /category.title !== group.title/);
  const css = read("app/menu/menu.css");
  assert.match(css, /\.rc-menu-group-photo img \{[\s\S]*?height: auto;[\s\S]*?margin-inline: auto;[\s\S]*?object-fit: contain;/);
  assert.match(css, /\.rc-menu-group-intro \{[\s\S]*?flex-direction: column;[\s\S]*?align-items: center;/);
  assert.match(css, /\.rc-menu-category-nav \{[\s\S]*?justify-content: center;/);
  assert.doesNotMatch(css, /rc-menu-lunch-crop|rc-menu-chevron|rc-menu-group-image|rc-menu-group-header/);
});

test("the original menu hero photos and centred single-column specials style are local", () => {
  const browser = read("app/menu/menu-browser.tsx");
  const css = read("app/menu/menu.css");
  const weekly = read("app/menu/weekly-specials.tsx");
  assert.match(browser, /rc-menu-hero-panel/);
  assert.match(browser, /ref=\{navRef\} className="rc-menu-nav"/);
  assert.match(css, /hero-desktop.webp/);
  assert.match(css, /hero-mobile.webp/);
  for (const image of ["hero-desktop.webp", "hero-mobile.webp"]) {
    assert.ok(existsSync(new URL(`../public/images/menu/${image}`, import.meta.url)));
  }
  assert.match(weekly, /<MenuItems items=\{category.items\} specials/);
  assert.match(css, /\.rc-menu-special-items \{\s*grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /font-family: "Dancing Script"/);
  assert.match(read("app/menu/page.tsx"), /@fontsource\/dancing-script\/latin-400.css/);
  assert.match(read("app/menu/menu-items.tsx"), /specials \? "rc-menu-visually-hidden"/);
});
