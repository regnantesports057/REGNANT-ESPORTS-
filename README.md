# REGNANT ESPORTS (RGT) — Website

A standalone esports organization website. This project is independent of DOMINX ESPORTS and contains no DOMINX database or UI dependency.

## Stack
- React + Vite
- React Router
- Supabase Auth, Postgres and Storage
- Lucide + React Icons

## 1. Local setup
```bash
npm install
cp .env.example .env
npm run dev
```
Open the local URL shown by Vite.

## 2. Create a NEW Supabase project
Create a completely separate Supabase project for REGNANT ESPORTS. Do not reuse the DOMINX project.
1. In Supabase SQL Editor, run `supabase/schema.sql`.
2. In Project Settings → API, copy the Project URL and publishable/anon key.
3. Put them in `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Restart Vite after changing `.env`.
5. The website shows a backend-not-configured notice until both values are present. It does not claim data has been saved while offline.

Never put a `service_role` key or database password in `.env` or frontend code.

## 3. Create the first admin
1. In Supabase Dashboard → Authentication → Users, create an admin user and set a strong password.
2. Copy that user's UUID.
3. In SQL Editor run:
```sql
insert into public.admin_profiles(user_id, role)
values ('PASTE_AUTH_USER_UUID_HERE', 'owner');
```
4. Open `/admin/login` and sign in with that account.
5. Only UUIDs present in `admin_profiles` pass the database admin policies. Do not make public signups available for this site.

## 4. Content management
- Tournaments: add/edit/delete, poster upload, publish/unpublish.
- Tournament results: each result row references one tournament UUID and accepts multiple proof image paths. Public tournament result pages filter by the exact tournament ID.
- Social links: edit platform URLs.
- Management and roster: photos, profile fields and display order.
- Updates: image or text-only posts, publish/unpublish.
- About/contact: edit the site settings row.

Images are uploaded to the `rgt-media` Supabase Storage bucket. Public image viewing is enabled; writes/deletes require an authorized admin.

## 5. Deployment
```bash
npm run build
```
Deploy the generated `dist/` directory to Vercel, Netlify or another static host. Configure the two Vite environment variables in the hosting provider. Set SPA fallback/rewrite so routes resolve to `index.html`.

## 6. SEO
`index.html` includes title, description, theme color and Open Graph basics. `public/robots.txt` and `public/sitemap.xml` are included. Replace `https://regnantesports.com` in sitemap.xml with your final domain before launch.

## Notes / limitations
- The contact form validates fields and opens the visitor's email application using `mailto:`. For server-side form delivery, connect an email provider or edge function.
- Social URL fields are editable in the admin dashboard. The Social page always renders the required six platforms plus the Management tile.
- The admin dashboard is protected by Supabase Auth and RLS. Keep the admin allowlist table private and never expose service-role credentials.
- Upload preview is shown after upload; the Storage upload occurs before saving the record. Unused uploaded files can be removed from Supabase Storage if an admin cancels an edit.
