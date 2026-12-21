# River Café Ver-0.009 — Supabase and admin setup

This release is a single Next.js project, with public pages and /admin deployed together by the existing Netlify project. Use a new dedicated River Café Supabase project; do not reuse a database belonging to another client. The ZIP contains no credentials. The existing live domain and its DNS stay unchanged.

## 1. Create the database

1. Sign in to https://supabase.com/dashboard and create a new project named River Cafe in your chosen organisation.
2. Choose the nearest suitable available region to Kenya. Create a strong database password and store it privately.
3. Wait for the project to finish provisioning.
4. Open SQL Editor and create a new query. Paste the full contents of `supabase/001_setup_and_seed.sql` into the editor, then Run. The separate release SQL download is identical to this file.
5. The final query should show 5 sections, 36 categories, 263 menu items, 1 specials week, and 8 special items. Those are the initial import counts; they change after editing.
6. Do not edit the migration to insert your password or credentials. It runs transactionally and only seeds once. Re-running will not overwrite edits or restore deleted entries.

## 2. Create your first administrator

In Authentication, disable public signup (the “Allow new users to sign up” setting, or its equivalent). In Authentication > Users, create a user with your chosen email and a strong password. Use the dashboard's email confirmation option if offered. Copy that user's UUID (not the project ID).

In SQL Editor, run this query, replacing the placeholder with the exact user UUID:

```sql
insert into public.rc_admin_users (user_id)
values ('REPLACE_WITH_USER_UUID'::uuid)
on conflict (user_id) do nothing;

select u.email, a.created_at
from public.rc_admin_users a
join auth.users u on u.id = a.user_id;
```

Verify that your email is returned. Each authorised staff member needs their own owner-created account and membership record. Signing up alone never grants admin access. To revoke a staff member, remove their membership row from rc_admin_users in the dashboard/SQL editor. This release manages accounts through the Supabase dashboard; it has no in-app registration, password reset or role management.

## 3. Configure Netlify

In Supabase open the project Connect dialogue or project API settings. Copy the project URL and the **publishable** API key (legacy anon key is also accepted). Never use the service-role key, secret API key, database password, or direct database connection string.

In the existing River Café Netlify project, open its environment variable settings (Project configuration > Environment variables). Add:

| Variable | Value |
|---|---|
| SUPABASE_URL | Exact Supabase project URL |
| SUPABASE_PUBLISHABLE_KEY | Publishable API key (or legacy anon key) |

Set these for the deployment context you are testing and ensure the Functions runtime can access them (all scopes including Builds and Functions is appropriate). No values are committed to Git. If local connection testing is wanted later, copy .env.example to .env.local and populate it locally; the latter is gitignored.

## 4. Install, test and deploy

Unzip the full source into a new empty folder then copy its contents into the existing Program Files folder, choose Replace for existing files. Do not merge via “Keep both”, and do not replace the existing .git directory. In Windows CMD already in Program Files:

```bat
npm ci
npm test
npm run lint
npm run typecheck
npm run build
```

Once all pass:

```bat
git add .
git commit -m "Ver-0.009 - Supabase Menu and Admin Foundation"
git push
```

Netlify will build the connected website from GitHub.

## 5. Verify

- Open https://river-cafe-website.netlify.app/admin. Sign in with your new administrator account.
- Check dashboard counts, menu categories and existing entries.
- Open a regular item, make a harmless test edit, save and reload the public /menu in a separate browser window. Restore the original immediately.
- Create a future-dated specials draft. Add items, confirm ingredients and any dietary/allergen labels with the kitchen, then publish when intended. Drafts do not appear publicly. Published specials are only shown during their date range, inclusively, using Nairobi local time; do not publish overlapping weeks. Expired specials are not shown; no weekly specials displays a neutral message.
- Hide an item and verify that it disappears from the public menu; restore its availability.
- Sign out and confirm direct admin page links redirect to sign-in.
- Keep the public demo no-index setting and live DNS unchanged until the migration is approved.

Development verification: automated tests, lint, typecheck, production build, local PostgreSQL-compatible schema/RLS tests and an isolated mock Auth/PostgREST browser workflow passed. Actual Supabase provisioning, credentials, production Netlify runtime and staff accounts must be verified in your own project.
