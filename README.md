# The River Café — Ver-0.009.2

Menu page. All regular menu sections and the existing weekly specials now have a complete, responsive menu design. Homepage event cards now all lead to /events; their approved layout is unchanged. The Gallery, Contact Us, Events page, shared header/sidebar and footer remain unchanged. All four remaining unpublished routes continue to display their internal Coming Soon pages.

## Build scope

- Ver-0.009.2: completely removed the menu accordions. All main sections stay visible with centred title dividers, original full photographs centred below their titles, and centred wrapping subcategory links underneath. Search still filters regular menu items; the sticky section links and existing direct links remain intact. Weekly Specials styling, menu data, Supabase and admin are unchanged.

- Ver-0.009.1: public menu accordion headers are now text-only. Expanding a section displays the full original photograph (without zooming or clipping) alongside its subcategory links; the mobile layout stacks the photo above the links. Breakfast remains open initially, and search and direct section links retain their existing behaviour. No database or admin changes.

- Ver-0.009: Supabase-backed menu and same-project secure admin. All existing regular menu entries and specials are imported through a transactional, one-time seed. Public menu presentation, routes and forms retain the approved styling.
- Admin at `/admin`: owner-authorised email/password login, menu and category editing, availability, verified dietary information, scheduled specials drafts, publishing and archiving. Public read-only access is enforced in PostgreSQL with row-level security. Database writes are authorised both in Next.js and in Supabase.
- Follow **[Supabase setup](docs/supabase-setup.md)** before deploying the connected build. The unconfigured preview retains the bundled approved menu snapshot; once connected, Supabase is the authoritative menu source. If the configured database is unavailable, the public menu displays an availability notice rather than stale prices.

- Ver-0.008.3: restored the original Menu hero with the original desktop and mobile photos, translucent panel, price/payment notices and existing buttons plus the Weekly Specials anchor. Sticky navigation is retained. Specials only are centred, one-column, bold names with inline prices and locally bundled Dancing Script, 30px desktop and 24px mobile, for descriptions/listed ingredients. The decorative dividers, original special data, regular menu layout and accordions remain intact.

- Ver-0.008.2: pricing and payment notices at the top. Only the five main regular menu sections are expandable; Breakfast starts expanded, others start collapsed. Categories within each section are always visible when that section is open. Search opens matching groups and clearing search restores the default state. Section shortcuts and direct links open the correct group. Weekly Specials are permanently visible with ornamental double-rule and diamond dividers. The prior lunch photograph crop was superseded in Ver-0.009.1.
- Separately structured description, listed ingredients, confirmed dietary tags, contains and may-contain allergens. Unreviewed tags/allergens remain null. Only original, clearly stated components are separated; mixed preparation/options/serving text remains in the description and all source text is retained.

- Complete public menu: 263 regular entries across 36 categories and eight published weekly specials (19–25 December 2026). Source wording, descriptions and prices retained; the one missing standalone price is explicitly marked Ask for price. Eggs Benedict retains its published priced variants.
- Weekly specials feature banner, section navigation, category shortcuts, searchable regular menu and all original menu content. Preserves homepage deep links.
- Structured menu data contract and completed Supabase migration. See docs/menu-data-handover.md for data details.

- Shared custom dropdown and calendar controls on all three event enquiry forms, matching the River Café green, Ubuntu font and existing fields. The Contact Us form already contains no dropdown or date fields and is unchanged.
- Calendar opens directly to the right of its trigger when room permits; otherwise immediately below or above, fitting the visible viewport. Dropdown is aligned to its trigger. Both track the trigger on scroll and resize, close on outside click/Escape, and support keyboard selection.
- Date display uses British date formatting while the submitted value stays ISO YYYY-MM-DD. Calendar uses Nairobi date, disables weekends and past dates, and has month navigation and clear/close actions. Form error handling, guest capacity, time validation and the four Netlify definitions are unchanged.

- Three dedicated event enquiry pages at the existing URLs /private-function, /private-cocktail-function and /newpage, with distinct original event photos, heading, capacity and form.
- Preserves all nine original enquiry fields and published event type and time options. The enquiry form requires name, email, event type, guest count, event date, start and finish; phone and additional information are optional.
- Validates capacity (Catering 25–150 seated; Cocktail 1–450 standing; À la carte 1–80 seated), weekdays, Nairobi-local date and chronological times including following-day finishing times. Requests are enquiries, not confirmed bookings.
- Each event form is separately detected by Netlify via public/__forms.html. Existing contact form remains intact.

- Modern Events page with the original banner and event section photographs, three event types, original capacities and restricted private function hours.
- All eight photographs in the original Recent Events Gallery, original order and mirrored asymmetric arrangement; no visible photo descriptions or filters. Accessible full-size photo viewer with arrow keys, swipe and focus restoration.
- Event enquiry buttons preserve the three original internal routes, which now display complete dedicated enquiry pages.

- Modern two-column Contact Us page with a photo of the café, original published email, phone, location, postal address and opening hours.
- Click-to-call, direct email and Google Maps directions.
- Responsive enquiry form with Name, Phone, Email and Message. Name, email and message are required; phone is optional.
- Integrated Netlify Forms submission, no additional project, credentials, or packages. Static detection form at public/__forms.html; AJAX encoding, honeypot, submission feedback and retained input on errors.
- Development search indexing remains disabled. The new site is a public preview, not a protected site.


## Verification

From Program Files: npm ci, npm test, npm run lint, npm run typecheck, npm run build.
The version display identifier is 0.009.2, the npm semver is 0.9.2.

## Deploy and activate the forms

1. In the River Café Netlify project, click **Forms** and enable form detection if it is not already enabled. Enable it before deploying (or trigger a fresh deployment afterwards).
2. Push main to GitHub; Netlify builds automatically.
3. In Netlify Forms, verify the four detected forms: **contact**, **event-catering**, **event-cocktail**, **event-a-la-carte**.
4. Submit a clearly marked test enquiry from each preview form. Confirm each submission appears in its corresponding Netlify Forms inbox with all fields. Check spam submissions if necessary.
5. In the project's Forms settings / form submission notifications, add email notifications for the three event forms, and the contact form if not already configured. Use your own email during preview if preferred; for launch, use the café's approved recipient (the published contact address is supervisor@therivercafekarura.com).
6. Send further test enquiries and confirm email delivery for each form. No notification has been configured in the supplied source or sent from local tests. Local Next.js alone does not process Netlify Forms.
7. Review form data handling with the client before going live.

Do not change the existing domain or DNS until all pages have been migrated and approved.

## Further work

Build and approve the four remaining pages individually, replacing their Coming Soon implementations. Retain existing URLs. Complete client review of the connected menu and admin workflows; consider password recovery, account management, and other admin improvements after approval.
