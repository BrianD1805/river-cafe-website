# Menu data — Ver-0.008.3

The menu is deliberately designed before connecting the database. It uses a structured data contract in `app/menu/menu-data.ts` and a single dataset in `app/menu/menu-data.json`. The public page and menu components depend on the contract, not on the physical storage. No Supabase project, credentials, admin route, or database writes are required for this version.

## Migration source

- Source: https://www.therivercafekenya.com/menu, retrieved 21 December 2026.
- Five regular sections containing 36 published categories and 263 regular items. Each item retains its source name, description (including ingredient/variant details), and published price text. Formatting/whitespace normalized; no new prices supplied.
- Chicken nugget tempura & chips had no published price, so the public menu reads “Ask for price”. Eggs Benedict has its three prices in the source description and retains those lines. Bottega Vinai Carbs (Italy) preserves the original “5,000” notation. Source cigarette listings are retained neutrally in the final section, as on the existing menu.
- Eight specials from the published 19–25 December week. The live source specified Saturday 19 December through Friday 25 December; 2026 is consistent with the retrieval date and matching weekdays. The panel displays the precise validity dates, not an undated “this week” claim.
- Original breakfast/lunch images converted to WebP and bundled locally (not hotlinked).
- Existing home anchors #Breakfast, #Lunch and #Drinks remain valid, with #Beverages as an alias and #AlcoholicBeverages also supported.

## Recommended Supabase admin implementation

1. Keep the public page and admin inside this same Next.js project. Create Supabase tables using permanent IDs, order, and availability fields. Suggest `menu_sections`, `menu_categories`, `menu_items`, `menu_item_prices` (label, optional numeric amount in KES, order), `special_weeks` (start/end dates), and `special_items` (section, display name, description, prices, order). Retain original price labels to accommodate multi-option variants.
2. Import the existing JSON rows once with stable IDs to avoid duplicate records. Preserve source order and all original price labels; review missing/variant prices with the client before editing.
3. Enable Supabase Auth and row-level security. Restrict writes (including specials and availability) to authorized admin accounts; public reads should only expose published content. Never expose a service-role key to the browser.
4. Build /admin/menu for add/edit/delete/reorder items and prices, category management, and availability. Build /admin/specials for drafting and publishing a dated week of specials, reordering dishes and archiving previous weeks.
5. Implement a server-side data loader returning the existing MenuData contract; render only the published week that applies in Africa/Nairobi. If no valid week exists, show an honest no-current-specials state, not expired dishes. Use appropriate revalidation after publication so public menu reflects changes without another GitHub deployment.
6. Test admin authorization, data import and updates, public readability, expiry and timezone boundary behaviour. Keep the same public design and Netlify deployment.

The JSON is the working data source for Ver-0.008.3 only. Weekly specials in this build are a dated snapshot, not automatically synchronized with the live original site.

## Recipe and food information — Ver-0.008.1

- Each item has separate `description`, `ingredients` (published list, not a full verified recipe), `sourceDescription` (original unedited source text), `prices`, `allergens`, `mayContainAllergens`, and `dietaryTags`. Ninety items with straightforward original listed components have those components in the ingredients field; ambiguous mixed prose remains in the description. No new ingredients have been added.
- The `food-info.ts` catalogue provides selectable dietary symbols and explicit allergen labels. These are rendered only when values are assigned. Null means not reviewed. Empty confirmed arrays do not display a claim of being allergen-free. Do not infer labels from ingredient names, dish names, or category names.
- Admin should allow independent review of actual ingredients, substitutions, variants, and cross-contact; maintain a reviewed date and reviewer. Publish allergen/dietary tags only after kitchen confirmation. Preserve a separate contains and may-contain declaration and prevent incompatible tags. Recipe or supplier changes should require re-review. Seek the café's local regulatory requirements before launch.
- The regular menu and weekly specials use the same item renderer. Add/edit these fields in the future admin, not in a separate project. No Supabase is connected yet.

Ver-0.008.2 changes the display only: pricing/payment notes move to the top, main sections alone toggle, Breakfast opens by default, search reveals matching sections, and the weekly specials categories remain permanently visible with ornamental dividers. The JSON dataset and food-information contract are unchanged.

Ver-0.008.3 restores the source menu hero (desktop and mobile photos, translucent panel, existing navigation) and uses single-column centred Weekly Specials with inline prices and Dancing Script. The ingredient label is visually hidden on specials, not deleted from the data; regular menu ingredient labels are unaffected. All source menu data is unchanged.
