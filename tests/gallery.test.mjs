import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const photographs = JSON.parse(read("app/gallery/gallery-data.json"));

test("all 20 published gallery entries remain in original order, including both original sandwich entries", () => {
  assert.equal(photographs.length, 20);
  assert.deepEqual(photographs.map(p=>p.id), Array.from({length:20},(_,i)=>`gallery-${String(i+1).padStart(2,"0")}`));
  assert.equal(new Set(photographs.map(p=>p.src)).size,20);
  for(const photo of photographs){
    assert.ok(photo.alt);
    assert.ok(["The Café","Food & Drink","Outdoors"].includes(photo.category));
    assert.ok(photo.width>0&&photo.height>0&&photo.thumbnailWidth>0&&photo.thumbnailHeight>0);
    assert.ok(statSync(new URL(`../public${photo.src}`,import.meta.url)).size>1000);
    assert.ok(statSync(new URL(`../public${photo.thumbnail}`,import.meta.url)).size>1000);
    assert.ok(Math.abs(photo.thumbnailWidth/photo.thumbnailHeight-photo.width/photo.height)<0.005);
  }
});

test("Gallery is migrated and retains mailing list, without live website links", () => {
  const page=read("app/gallery/page.tsx");
  assert.match(page, /<Gallery \/>/);
  assert.match(page, /https:\/\/eepurl\.com\/dKVBLI/);
  assert.doesNotMatch(page, /ComingSoon|therivercafekenya\.com/);
});

test("original-sized photo viewer and accessible filters and navigation are implemented", () => {
  const component=read("app/gallery/gallery.tsx");
  assert.match(component,/category === "All photos" \? photographs/);
  assert.match(component,/dialog.showModal\(\)/);
  assert.match(component,/src=\{activePhoto.src\}/);
  assert.match(component,/aria-label="Previous photo"/);
  assert.match(component,/aria-label="Next photo"/);
  assert.match(component,/aria-label="Close photo viewer"/);
  assert.match(component,/event.key === "ArrowLeft"/);
  assert.match(component,/event.key === "ArrowRight"/);
  assert.match(component,/lastTrigger.current\?\.focus\(\)/);
  assert.match(component,/handleTouchEnd/);
});
