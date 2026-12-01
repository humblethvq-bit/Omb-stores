# OMB Stores

Only My Brothers — phone shop, accessories and repairs website for
Kasoa Danchira, Mataheko Junction, Ghana.

## Getting started
Requires Node.js 18+.
```bash
npm install
npm run dev
```
Then open the URL Vite prints (usually `http://localhost:5173`).

## Build for production
```bash
npm run build
npm run preview
```
`npm run build` outputs a static site to `dist/`, deployable to static hosts.

## Project structure
```
index.html
src/main.jsx
src/index.css
src/OMBStores.jsx
public/images/products/
supabase/schema.sql
supabase/README.md
SECURITY.md
```

## Editing content
Edit `src/OMBStores.jsx`:
- contact config and WhatsApp number
- `PRODUCTS` catalogue
- `REPAIR_SERVICES`

## Current commerce flow
Ordering, repair booking and installment enquiries currently route through WhatsApp. The cart persists in browser `localStorage`. There is no backend wired into the public app yet.

## Supabase foundation
See `supabase/README.md` for setup and `supabase/schema.sql` for the initial database/RLS schema. This starter is not yet connected to the frontend. Never commit the Supabase service-role key.
