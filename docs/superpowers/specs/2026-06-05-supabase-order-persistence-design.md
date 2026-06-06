go ahead# Supabase Order Persistence — Design Spec
**Date:** 2026-06-05  
**Status:** Approved

---

## Overview

Add Supabase order persistence to the existing OjasCollection Next.js app. After a Razorpay payment is successfully verified server-side, a full order record (customer, address, items, totals, Razorpay IDs) is written to a Supabase `orders` table using the service-role key. No new service, no new repo — three targeted changes to the existing codebase.

---

## Architecture & Data Flow

```
Browser                      Next.js API routes          Supabase
───────                      ──────────────────          ────────
1. POST /create-order ──────► compute amount server-side
   { items }                 create Razorpay order
                             return { orderId, amount, currency }

2. Razorpay checkout.js modal opens in browser
   (key_id is public by design; secret never leaves server)

3. POST /verify ────────────► verify HMAC-SHA256 signature
   { razorpay_order_id,       if invalid → 400, stop
     razorpay_payment_id,     if valid →
     razorpay_signature,        compute total server-side
     address: AddressForm,      INSERT into orders ─────────────►
     items: CartItem[] }      return { success: true }
```

The Supabase write only happens **after** signature verification passes. The service-role key is used exclusively in the API route — it is never sent to the client and never prefixed `NEXT_PUBLIC_`.

---

## Supabase Schema

### Table: `orders`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | PK, `gen_random_uuid()` | Internal row ID |
| `razorpay_order_id` | `text` | `UNIQUE NOT NULL` | Prevents duplicate inserts on retry |
| `razorpay_payment_id` | `text` | `NOT NULL` | |
| `customer_name` | `text` | `NOT NULL` | |
| `customer_email` | `text` | `NOT NULL` | |
| `customer_phone` | `text` | `NOT NULL` | |
| `address` | `jsonb` | `NOT NULL` | `{ address1, address2, city, state, pincode }` |
| `items` | `jsonb` | `NOT NULL` | `[{ productId, name, quantity, price }]` |
| `total_inr` | `integer` | `NOT NULL` | Total in INR (not paise) |
| `created_at` | `timestamptz` | `DEFAULT now()` | |

**Row Level Security:** enabled. No public read or write policies. Only the service-role key (server-side) can insert.

**Migration SQL:**
```sql
create table orders (
  id                  uuid primary key default gen_random_uuid(),
  razorpay_order_id   text unique not null,
  razorpay_payment_id text not null,
  customer_name       text not null,
  customer_email      text not null,
  customer_phone      text not null,
  address             jsonb not null,
  items               jsonb not null,
  total_inr           integer not null,
  created_at          timestamptz not null default now()
);

alter table orders enable row level security;
```

---

## Code Changes

### 1. New: `src/lib/supabase.ts`

A single server-only Supabase client using the service-role key. Not exported for client use.

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
```

### 2. Modified: `src/app/api/checkout/verify/route.ts`

**New request body shape:**
```ts
{
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
  address: AddressForm       // ← new
  items: CartItem[]          // ← new
}
```

**New flow:**
1. Validate all required fields present (including address + items)
2. Verify HMAC-SHA256 signature — return 400 immediately if invalid (no DB write)
3. Compute total server-side from `items` against the product catalogue (same logic as `create-order`)
4. Insert into Supabase `orders` table
5. Return `{ success: true }`

If the Supabase insert fails (e.g. duplicate `razorpay_order_id` on retry), log the error but still return `{ success: true }` — the payment was valid; the duplicate record is not a payment failure.

### 3. Modified: `src/app/checkout/page.tsx`

The `handler` callback passed to Razorpay already fires with `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`. Extend the verify fetch body to include `address` (already in `form` state) and `items` (already in cart store):

```ts
body: JSON.stringify({ ...response, address: form, items })
```

No other frontend changes needed.

---

## Environment Variables

```
# Server-only (no NEXT_PUBLIC_ prefix)
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

Add both to `.env.local` (development) and to the deployment environment (production). The service-role key must never be prefixed `NEXT_PUBLIC_` — that would expose it in the client bundle.

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| Signature invalid | 400, no DB write |
| Missing fields in body | 400 |
| Supabase insert fails (network) | Log error, return `{ success: true }` — payment was valid |
| Duplicate `razorpay_order_id` (retry) | Supabase unique constraint prevents double-insert; treat as success |
| Unknown server error | 500 |

---

## Security Notes

- `SUPABASE_SERVICE_ROLE_KEY` is used only inside API routes — never on the client
- DB write is gated behind signature verification; a forged request cannot write to the DB
- `razorpay_order_id` unique constraint prevents replay attacks from creating duplicate order rows
- Total is recomputed server-side; the client-supplied `items` array is used only for storing line item details, not for computing what to charge

---

## Files Touched

```
src/
├── lib/
│   └── supabase.ts                         ← new
├── app/
│   ├── api/
│   │   └── checkout/
│   │       └── verify/route.ts             ← modified
│   └── checkout/page.tsx                   ← modified (one line in handler)
.env.local                                  ← two new vars
```

---

## Out of Scope

- Razorpay webhooks (deferred — can be added later without changing this design)
- Order status management (`shipped`, `delivered`)
- Admin dashboard / order viewing UI
- User accounts / order history per customer
