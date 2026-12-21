# The River Café — Ver-0.002.1

Internal Coming Soon pages. Approved Ver-0.002 home page design, content, original client photography and common site shell are preserved.

## Build scope
- All links within the site remain on the preview domain. Eleven dedicated pages are implemented for Menu, Gallery, Contact, Events, Tea & Coffee, Friends Of Karura Forest, Catering, Cocktail, À la carte, Dog Policy and Playground Safety.
- Each pending page has its own URL, branded Coming Soon panel, and a Back to Home link. All pages use the shared sidebar/mobile navigation and footer.
- The original menu category hash targets Breakfast, Lunch and Drinks are retained on the pending menu.
- External social media and website designer links are unchanged.
- Search indexing remains disabled. The new site is a public preview, not a protected site.
- No real menu content, admin system or database is implemented yet.

## Verification
From Program Files: npm ci, npm test, npm run lint, npm run typecheck, npm run build.
The version display identifier is 0.002.1, the npm semver is 0.2.1.

## Deploy
Push main to GitHub, and Netlify builds automatically. Do not change the existing domain or DNS until all pages have been migrated and approved.

## Further work
Build and approve each non-menu page individually, replacing its ComingSoon implementation. Retain the existing URLs. Develop the Menu page last in coordination with a secure /admin within this same project, including menu item management and weekly specials management. No separate website.
