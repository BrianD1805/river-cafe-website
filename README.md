# The River Café — Ver-0.003

Gallery Page Design. The approved Home page, shared header/sidebar and footer are unchanged. All remaining unpublished routes continue to display their internal Coming Soon pages.

## Build scope
- All 20 entries from the existing Gallery page (the original photographs, including the original duplicate sandwich image).
- Responsive masonry layout preserves each photograph's natural proportions.
- All photos / The Café / Food & Drink / Outdoors filters; All photos shown by default.
- Full-screen native-dialog viewer displays original locally bundled JPEGs without cropping; arrow keys, buttons, escape, swipe and focus restoration.
- Resized WebP thumbnails for efficient loading, with original JPEG files retained.
- Retains the original mailing list link, opening separately.
- Development search indexing remains disabled. The new site is a public preview, not a protected site.
- No change to the menu or admin system; develop those together last.

## Verification
From Program Files: npm ci, npm test, npm run lint, npm run typecheck, npm run build.
The version display identifier is 0.003, the npm semver is 0.3.0.

## Deploy
Push main to GitHub, and Netlify builds automatically. Do not change the existing domain or DNS until all pages have been migrated and approved.

## Further work
Build and approve each remaining non-menu page individually, replacing its Coming Soon implementation. Retain existing URLs. Develop the Menu page last in coordination with a secure /admin within this same project.
