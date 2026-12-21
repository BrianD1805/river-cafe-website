import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Events preserves the published weekday restriction, capacities and internal enquiry links", () => {
  const page=read("app/events/page.tsx");
  for(const value of ["Monday to Friday","outside normal restaurant opening hours only","25–150 guests seated","Up to 450 guests standing","Up to 80 guests seated","/private-function","/private-cocktail-function","/newpage","Recent Events Gallery"]){
    assert.ok(page.includes(value),value);
  }
  assert.match(page,/<EventGallery \/>/);
  assert.doesNotMatch(page,/ComingSoon|therivercafekenya\.com/);
  for(const name of ["events-hero","events-catering","events-cocktail","events-a-la-carte"]){
    assert.ok(page.includes(`/images/events/${name}.webp`));
    assert.ok(readFileSync(new URL(`../public/images/events/${name}.webp`,import.meta.url)).length>1000);
  }
});

test("eight original event photographs remain in the published order, without replacement or modification", () => {
  const photos=JSON.parse(read("app/events/event-gallery-data.json"));
  assert.deepEqual(photos.map(p=>p.src.split("/").at(-1)),["Events_004.jpeg","Events_008.jpeg","Events_003.jpeg","Events_007.jpeg","Events_006.jpeg","Events_005.jpeg","Events_001.jpeg","Events_002.jpeg"]);
  assert.equal(new Set(photos.map(p=>p.id)).size,8);
  for(const photo of photos){
    const file=readFileSync(new URL(`../public${photo.src}`,import.meta.url));
    assert.equal(createHash("sha256").update(file).digest("hex"),photo.sha256);
    assert.equal(photo.width,1280);
    assert.equal(photo.height,622);
    assert.ok(photo.alt);
  }
});

test("asymmetric gallery is mirrored, caption-free, and opens original full-size photographs", () => {
  const gallery=read("app/events/event-gallery.tsx"),css=read("app/globals.css");
  assert.match(css,/\.events-gallery-photo:nth-child\(1\) \{ grid-area: 1 \/ 1 \/ 3 \/ 5;/);
  assert.match(css,/\.events-gallery-photo:nth-child\(8\) \{ grid-area: 3 \/ 7 \/ 5 \/ 11;/);
  assert.doesNotMatch(gallery,/figcaption|viewer-caption|gallery-filters/);
  assert.match(gallery,/src=\{photo.src\}/);
  assert.match(gallery,/dialog.showModal\(\)/);
  assert.match(gallery,/aria-label="Previous photo"/);
  assert.match(gallery,/aria-label="Next photo"/);
  assert.match(gallery,/aria-label="Close photo viewer"/);
  assert.match(gallery,/lastTrigger.current\?\.focus\(\)/);
});
