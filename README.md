# The River Café — Ver-0.002

Home page design and shared site shell, using the existing client website as the approved visual/content reference.

## Build scope
- Reusable desktop sidebar and mobile navigation
- Original tree emblem, green brand accents, locally served Ubuntu and photography
- Original homepage section order: welcome, about, menu, guest reviews, event options, final event photograph, footer
- Accessible mobile navigation and manual review carousel
- All not-yet-migrated pages temporarily link to the existing live website through app/site-links.ts.
- No admin, menus editor, new routes or database in this build.
- Development search indexing remains disabled. The new site is a public preview, not a protected site.

## Verification
From Program Files: npm ci, npm test, npm run lint, npm run typecheck, npm run build.
The version display identifier is 0.002, the npm semver is 0.0.2.

## Deploy
Push main to GitHub, and Netlify builds automatically. Do not change the existing domain or DNS until all pages have been migrated and approved.

## Further work
Approve the Home page on desktop/mobile, then migrate each remaining page individually. Change siteHref's migratedPaths only once each new route is ready. Implement a secure /admin within the same app for weekly specials in a later release.

## Release validation
The production build was rendered and exercised at 1440px, 768px, 390px and 320px viewport widths. Navigation, Escape to close the mobile menu, review previous/next and selection, local images, no horizontal overflow, and absence of browser runtime errors were checked.
