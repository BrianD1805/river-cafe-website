import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("homepage retains original section order and uses shared layout", () => {
  const page = read("app/page.tsx");
  const ordered = ['className="hero"', 'id="about"', 'id="menu"', "<Reviews />", 'id="events"', 'className="evening-image"'];
  const positions = ordered.map(token => page.indexOf(token));
  assert.ok(positions.every(n => n >= 0));
  assert.deepEqual(positions, [...positions].sort((a,b) => a-b));
  assert.match(read("app/layout.tsx"), /<SiteHeader \/>/);
  assert.match(read("app/layout.tsx"), /<SiteFooter \/>/);
});

test("original cafe photography and logo are bundled locally", () => {
  const images = ["logo.png","hero.jpg","about-forest.jpg","about-restaurant.jpg","breakfast.jpeg","lunch.jpeg","beverages.jpg","reviews.jpg","catering.jpg","cocktail.jpg","a-la-carte.jpg","event-evening.jpeg"];
  const source = ["app/page.tsx", "app/components/site-header.tsx", "app/components/reviews.tsx", "app/site-links.ts"].map(read).join("\n");
  for (const name of images) {
    assert.ok(statSync(new URL(`../public/images/${name}`, import.meta.url)).size > 1000);
    assert.ok(source.includes(`/images/${name}`), `${name} used in site`);
  }
  assert.doesNotMatch(source, /irp\.cdn-website\.com/);
});

test("all original navigation and linked menu/event paths remain available", () => {
  const source = read("app/site-links.ts");
  for (const path of ["/menu", "/gallery", "/contact", "/events", "/our-tea-and-coffee", "/fkf", "/menu#Breakfast", "/menu#Lunch", "/menu#Drinks"])
    assert.ok(source.includes(`"${path}"`), path);
  const home = read("app/page.tsx");
  assert.equal([...source.matchAll(/path: "\/events", image:/g)].length, 3);
  assert.match(home, /key=\{item.title\} className="image-card event-card"/);
  const footer = read("app/components/site-footer.tsx");
  assert.match(footer, /dog-policy/);
  assert.match(footer, /playground-safety/);
  assert.match(footer, /5:45pm/);
  assert.match(source, /return path;/);
  assert.doesNotMatch(source, /therivercafekenya\.com/);
});

test("mobile navigation and review controls have accessible labels", () => {
  const header = read("app/components/site-header.tsx");
  assert.match(header, /aria-expanded=\{open\}/);
  assert.match(header, /event.key === "Escape"/);
  const reviews = read("app/components/reviews.tsx");
  for (const name of ["Dsbali", "CossyWombat", "Andrew D", "Mogusu Angela", "Nutan Shah"]) assert.ok(reviews.includes(name));
  assert.match(reviews, /aria-label="Previous review"/);
  assert.match(reviews, /aria-label="Next review"/);
  assert.match(reviews, /aria-live="polite"/);
});
