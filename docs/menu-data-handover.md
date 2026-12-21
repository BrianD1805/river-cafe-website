# Menu data — Ver-0.009

The approved menu uses the data contract in `app/menu/menu-data.ts` and source snapshot in `app/menu/menu-data.json`. In Ver-0.009 the public page reads Supabase when configured, while keeping the existing design. See [Supabase setup](supabase-setup.md) for the connection and first administrator setup.

## Migration source

- Source: https://www.therivercafekenya.com/menu, retrieved 21 December 2026.
- Five regular sections containing 36 published categories and 263 regular items. Each item retains its source name, description (including ingredient/variant details), and published price text. Formatting/whitespace normalized; no new prices supplied.
- Chicken nugget tempura & chips had no published price, so the public menu reads “Ask for price”. Eggs Benedict has its three prices in the source description and retains those lines. Bottega Vinai Carbs (Italy) preserves the original “5,000” notation. Source cigarette listings are retained neutrally in the final section, as on the existing menu.
- Eight specials from the published 19–25 December week. The live source specified Saturday 19 December through Friday 25 December; 2026 is consistent with the retrieval date and matching weekdays. The panel displays the precise validity dates, not an undated “this week” claim.
- Original breakfast/lunch images converted to WebP and bundled locally (not hotlinked).
- Existing home anchors #Breakfast, #Lunch and #Drinks remain valid, with #Beverages as an alias and #AlcoholicBeverages also supported.

## Implemented Supabase structure

- `rc_menu_sections`, `rc_menu_categories`, `rc_menu_items`: regular menu with stable IDs, ordering, visibility, descriptions, ingredients and preserved original price text.
- `rc_special_weeks`, `rc_special_items`: dated specials with draft, published and archived states; only published, in-date, available items are publicly visible. Dates use Africa/Nairobi. Overlapping published weeks are prevented by a database constraint.
- `rc_admin_users`: owner-managed membership referencing Supabase Auth users. Users cannot grant themselves admin access.
- `rc_seed_history`: private migration ledger. Initial data imports once, without overwriting existing records or restoring deleted ones on re-run.
- Prices remain textual to faithfully handle source variants and missing prices. Staff can edit the display prices from admin.
- Original source descriptions are retained; independently reviewed allergen and dietary flags are opt-in only. No dietary or allergy guarantees are inferred.
- Public queries are uncached, so saved changes appear when visitors reload the menu. If the configured service is unavailable, the public page shows a notice rather than outdated prices.
- The in-project `/admin` handles content. User creation and admin membership remain with the Supabase project owner.
