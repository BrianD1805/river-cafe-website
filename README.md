# The River Café — Ver-0.005

Events Page Design. The approved Home, Gallery and Contact Us pages, shared header/sidebar and footer remain unchanged. All eight remaining unpublished routes continue to display their internal Coming Soon pages.

## Build scope

- Modern Events page with the original banner and event section photographs, three event types, original capacities and restricted private function hours.
- All eight photographs in the original Recent Events Gallery, original order and mirrored asymmetric arrangement; no visible photo descriptions or filters. Accessible full-size photo viewer with arrow keys, swipe and focus restoration.
- Event enquiry buttons preserve the three original internal routes, which remain Coming Soon until their respective pages are migrated.

- Modern two-column Contact Us page with a photo of the café, original published email, phone, location, postal address and opening hours.
- Click-to-call, direct email and Google Maps directions.
- Responsive enquiry form with Name, Phone, Email and Message. Name, email and message are required; phone is optional.
- Integrated Netlify Forms submission, no additional project, credentials, or packages. Static detection form at public/__forms.html; AJAX encoding, honeypot, submission feedback and retained input on errors.
- Development search indexing remains disabled. The new site is a public preview, not a protected site.
- No change to the menu or admin system; develop those together last.

## Verification

From Program Files: npm ci, npm test, npm run lint, npm run typecheck, npm run build.
The version display identifier is 0.005, the npm semver is 0.5.0.

## Deploy and activate the contact form

1. In the River Café Netlify project, click **Forms** and enable form detection if it is not already enabled. Enable it before deploying (or trigger a fresh deployment afterwards).
2. Push main to GitHub; Netlify builds automatically.
3. In Netlify Forms, verify the detected form named **contact**.
4. Submit a clearly marked test enquiry from the preview site. Confirm the submission appears in Netlify Forms, including Name, Phone, Email and Message. Check spam submissions if necessary.
5. In the project's Forms settings / form submission notifications, add an email notification for the contact form. Use your own email during preview if preferred; for launch, use the café's approved recipient (the published contact address is supervisor@therivercafekarura.com).
6. Send a further test enquiry and confirm email delivery. No notification has been configured in the supplied source or sent from local tests. Local Next.js alone does not process Netlify Forms.
7. Review form data handling with the client before going live.

Do not change the existing domain or DNS until all pages have been migrated and approved.

## Further work

Build and approve each remaining non-menu page individually, replacing its Coming Soon implementation. Retain existing URLs. Develop the Menu page last in coordination with a secure /admin within this same project.
