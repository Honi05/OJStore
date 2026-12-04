# OJStore

A full-stack e-commerce platform for OjasCollection, a store selling handcrafted jewellery and home décor. Customers browse the catalogue, manage a cart and pay online; administrators manage products, stock and orders from a protected dashboard.

**Live site:** [ojasstore.netlify.app](https://ojasstore.netlify.app/)

## Features

**Storefront**
- Product catalogue with category filtering and individual product pages
- Persistent cart (survives page reloads) with quantity controls
- Checkout with address capture and Razorpay online payments
- Shipping calculation (free above a configurable order value)

**Admin dashboard** (`/admin`)
- Email/password login restricted to an allow-list of admin accounts
- Create, edit and hide products; upload product images to Supabase Storage
- Stock management, kept separate from product visibility
- Order list with status tracking

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript (strict mode) |
| Database, auth and storage | Supabase (PostgreSQL) |
| Payments | Razorpay |
| Client state | Zustand |
| Styling | Tailwind CSS v4 |
| Testing | Jest, React Testing Library |

## Architecture

```
Browser ──► Next.js App Router
              ├── Server components / server actions ──► Supabase (PostgreSQL, Storage)
              ├── /api/checkout/create-order ──► Razorpay order
              ├── /api/checkout/verify       ──► signature check → order insert → stock update
              └── middleware.ts              ──► session refresh + admin route guard
```

### Payment flow and data integrity

The server never trusts amounts sent by the browser.

1. **Create order:** `create-order` loads current prices and stock from the database. It rejects missing, unavailable or out-of-stock items, then computes the total (including shipping) on the server before creating the Razorpay order.
2. **Verify payment:** `verify` recomputes the HMAC-SHA256 signature of `order_id|payment_id` with the secret key and compares it with a constant-time comparison (`crypto.timingSafeEqual`).
3. **Persist:** the order row is built from database prices, not client data. A unique constraint on `razorpay_order_id` stops a retried request from creating a duplicate order. Stock is decremented with a guard that prevents negative quantities.

### Security

- Row Level Security on the `products` table: the public can only read visible products, and only the service role can write.
- Storage policies: product images are publicly readable but only the service role can upload or delete them.
- Admin routes are protected in middleware by both an authenticated session and an email allow-list.
- Secret keys stay on the server; only the public Razorpay key ID and the Supabase anon key reach the browser.

## Database

SQL migrations live in [`supabase/migrations`](supabase/migrations):

| Migration | Purpose |
| --- | --- |
| `001_products_table.sql` | Products table, `updated_at` trigger, RLS policies |
| `002_add_is_visible.sql` | Separates catalogue visibility from stock status |
| `002_orders_status.sql` | Order status column |
| `003_seed_products.sql` | Initial product catalogue (idempotent) |
| `004_storage_policies.sql` | Access policies for the product image bucket |
| `005_orders_unique_razorpay.sql` | Unique constraint to prevent duplicate orders |

## Testing

```bash
npm test
```

The test suite covers:

- **Payment verification:** valid signatures pass; tampered order IDs, tampered payment IDs and wrong secrets fail.
- **Order building:** totals are computed from catalogue prices rather than client input, and unknown products are dropped.
- **Cart store:** add, remove, quantity updates, totals and clearing.
- **Catalogue helpers:** lookup by slug and category filtering.
- **UI components:** footer content, and the WhatsApp button hidden on checkout.

## Getting started

**Requirements:** Node.js 20+, a Supabase project and a Razorpay account (test mode works).

```bash
git clone https://github.com/Honi05/OJStore.git
cd OJStore
npm install
cp .env.local.example .env.local
```

Fill in `.env.local`:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |
| `SUPABASE_URL` | Supabase project URL (server-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `RAZORPAY_KEY_ID` | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret (server only) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay key ID exposed to the checkout widget |
| `ADMIN_EMAILS` | Comma-separated list of admin email addresses |

Apply the migrations in `supabase/migrations` in order (via the Supabase SQL editor or `supabase db push`), and create a public `product-images` bucket before running `004_storage_policies.sql`.

```bash
npm run dev      # development server on http://localhost:3000
npm run build    # production build
npm run lint     # ESLint
npm test         # Jest test suite
```

## Project structure

```
src/
├── actions/        Server actions (auth, orders, products)
├── app/            Routes: storefront, checkout, admin, API handlers
├── components/     UI components (storefront and admin)
├── contexts/       React context for product data
├── lib/            Supabase clients, cart store, shipping rules, data access
├── types/          Shared TypeScript types
└── middleware.ts   Session refresh and admin route protection
__tests__/          Unit tests for cart and catalogue logic
supabase/migrations SQL schema, policies and seed data
```

## Author

**Honi Arora** · [honiarora.com](https://honiarora.com) · [GitHub](https://github.com/Honi05)
