# Security notes

- The storefront is currently frontend-only. Customer enquiries, repairs, installment enquiries, and orders route through WhatsApp.
- Browser localStorage is used for the shopping cart only; it is not an authentication mechanism.
- Never commit secrets, Supabase service-role keys, private keys, passwords, or access tokens.
- Any admin privilege must be checked by Supabase Row Level Security, not only by hiding a page in React.
- The Supabase admin allowlist is stored in `public.admin_users`; do not use editable user metadata as the authority for admin access.
- Public order/repair submission policies are intentionally not enabled in this starter schema. They require server-side validation and abuse controls before enabling.
- Keep the public product catalogue readable only for active products; admin operations require the allowlist check.
- Before production, test every RLS policy with an anonymous session, a normal authenticated user, and the admin account.
