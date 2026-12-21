import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
test("package and lock versions agree", () => {
  const p = JSON.parse(read("package.json"));
  const l = JSON.parse(read("package-lock.json"));
  assert.equal(p.name, "river-cafe-website");
  assert.equal(p.name, l.name);
  assert.equal(p.version, l.version);
  assert.equal(p.version, l.packages[""].version);
  assert.deepEqual(p.dependencies, l.packages[""].dependencies);
});
test("Netlify uses the Next.js production build", () => {
  assert.match(read("netlify.toml"), /command = "npm run build"/);
  assert.match(read("netlify.toml"), /publish = "\.next"/);
});
test("development preview is not indexable", () => {
  assert.match(read("app/layout.tsx"), /index: false, follow: false/);
  assert.match(read("app/version.ts"), /"0\.009\.1"/);
});

