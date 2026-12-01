# Supabase setup for OMB Stores

This branch adds a database/auth foundation only; it does **not** yet wire a login UI into the storefront.

## 1. Create the Supabase project
- Create a project in Supabase.
- In Authentication settings, disable public sign-ups after you create your owner account, if you don't intend to allow customer accounts.
- Configure allowed redirect URLs for the actual deployed domain and local development.

## 2. Create the owner account
- Create your own account in Supabase Authentication (email/password).
- Confirm the email if email confirmation is enabled.
- Copy the user's UUID from the Auth users list.

## 3. Apply the schema
- Review and run `schema.sql` in Supabase SQL Editor.
- Add your own UUID to the admin allowlist table with:
  `insert into public.admin_users (user_id) values ('YOUR-OWNER-UUID');`
  Replace the placeholder with the real UUID. Never share your password or service-role key.

## 4. Keys
Only the Supabase project URL and **anon/public key** belong in the browser app's environment variables. Never put the service-role key in Vite variables, frontend code, Git, or a public repo.

## 5. Next implementation
The next PR should add the Supabase client, admin sign-in/sign-out, protected admin route, and admin product management UI. Then test RLS policies using anon and authenticated users before enabling any customer data submission.
