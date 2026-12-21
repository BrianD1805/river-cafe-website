# Menu data — Ver-0.008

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

The JSON is the working data source for Ver-0.008 only. Weekly specials in this build are a dated snapshot, not automatically synchronized with the live original site.
