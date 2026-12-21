import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const pending = [
  "our-tea-and-coffee", "fkf",
  "dog-policy", "playground-safety"
];
test("all four remaining client page routes have a dedicated Coming Soon page", () => {
  for (const slug of pending) {
    const page = read(`app/${slug}/page.tsx`);
    assert.match(page, /<ComingSoon title="/, slug);
    assert.match(page, /comingSoonMetadata\("/, slug);
  }
});
test("the shared Coming Soon page links back internally and remains non-indexable", () => {
  const page = read("app/components/coming-soon.tsx");
  assert.match(page, /Coming Soon/);
  assert.match(page, /href="\/"/);
  assert.match(page, /index: false, follow: false/);
  assert.doesNotMatch(page, /therivercafekenya\.com/);
});
