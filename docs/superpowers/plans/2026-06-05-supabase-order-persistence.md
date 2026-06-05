# Supabase Order Persistence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Persist full order records to a Supabase `orders` table after every successfully verified Razorpay payment.

**Architecture:** Expand the existing `POST /api/checkout/verify` route to accept `address` and `items` alongside the Razorpay fields; after signature verification passes, insert a complete order row into Supabase using the service-role key. A pure `buildOrderRow` helper is extracted for testability. The frontend sends one extra field in the verify call.

**Tech Stack:** `@supabase/supabase-js`, Supabase Postgres, Next.js App Router API routes, Jest, TypeScript.

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `src/lib/supabase.ts` | Create | Server-only Supabase client (service-role key) |
| `src/app/api/checkout/verify/route.ts` | Modify | Accept `address`+`items`, export `buildOrderRow`, insert to Supabase |
| `src/app/api/checkout/__tests__/verify.test.ts` | Modify | Add `buildOrderRow` tests |
| `src/app/checkout/page.tsx` | Modify | Send `address` + `items` in verify fetch body |
| `.env.local` | Modify | Add `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` |
| `.env.local.example` | Modify | Document the two new env vars |

---

## Task 1: Install `@supabase/supabase-js`

**Files:**
- Modify: `package.json` (via npm)

- [ ] **Step 1: Install the package**

```bash
npm install @supabase/supabase-js
```

Expected output: package added to `dependencies` in `package.json`.

- [ ] **Step 2: Verify install**

```bash
npx tsc --noEmit
```

Expected: no new errors (the package ships its own types).

---

## Task 2: Create the Supabase project and `orders` table

**Files:**
- None in repo — this is a Supabase dashboard step.

- [ ] **Step 1: Create a Supabase project**

Go to https://supabase.com, sign in, click **New project**. Give it a name (e.g. `ojascollection`). Wait for it to finish provisioning.

- [ ] **Step 2: Create the `orders` table**

In your project's **SQL editor**, run:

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

Expected: query runs with no errors; `orders` appears in the **Table Editor**.

- [ ] **Step 3: Copy your project credentials**

In the Supabase dashboard go to **Project Settings → API**. Copy:
- **Project URL** → this is `SUPABASE_URL`
- **service_role** secret (under "Project API keys") → this is `SUPABASE_SERVICE_ROLE_KEY`

Keep these ready for Task 3.

---

## Task 3: Add env vars

**Files:**
- Modify: `.env.local`
- Modify: `.env.local.example`

- [ ] **Step 1: Add to `.env.local`**

Append these two lines (replace the placeholders with the values you copied in Task 2):

```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

- [ ] **Step 2: Document in `.env.local.example`**

Open `.env.local.example` and append:

```
# Supabase (server-only — never prefix with NEXT_PUBLIC_)
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

---

## Task 4: Create `src/lib/supabase.ts`

**Files:**
- Create: `src/lib/supabase.ts`

- [ ] **Step 1: Write the file**

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
```

- [ ] **Step 2: Verify types**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/lib/supabase.ts .env.local.example package.json package-lock.json
git commit -m "feat: add Supabase client and orders table migration"
```

---

## Task 5: Write failing tests for `buildOrderRow`

**Files:**
- Modify: `src/app/api/checkout/__tests__/verify.test.ts`

`buildOrderRow` is a pure function that will be exported from the verify route. The tests import it directly — no HTTP layer, no mocking needed.

- [ ] **Step 1: Add imports at the top of the file**

Open `src/app/api/checkout/__tests__/verify.test.ts`. After the existing `import crypto from 'crypto'` line at the top, add:

```ts
import { buildOrderRow } from '@/app/api/checkout/verify/route'
import type { CartItem, AddressForm } from '@/types'
```

- [ ] **Step 2: Add the describe block at the bottom of the file**

After the closing `})` of the existing `describe('Razorpay signature verification', ...)` block, append:

```ts
const mockAddress: AddressForm = {
  fullName: 'Test User',
  email: 'test@example.com',
  phone: '9876543210',
  address1: '123 Main St',
  address2: '',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400001',
}

describe('buildOrderRow', () => {
  it('maps address fields onto customer_* columns', () => {
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, [])
    expect(row.customer_name).toBe('Test User')
    expect(row.customer_email).toBe('test@example.com')
    expect(row.customer_phone).toBe('9876543210')
    expect(row.address.city).toBe('Mumbai')
    expect(row.address.pincode).toBe('400001')
  })

  it('computes total_inr from catalogue prices (not client-supplied)', () => {
    // tiger-keychain price = 299, ganesh-pendant price = 499
    const items: CartItem[] = [
      { productId: 'tiger-keychain', quantity: 2 },
      { productId: 'ganesh-pendant', quantity: 1 },
    ]
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, items)
    expect(row.total_inr).toBe(299 * 2 + 499 * 1) // 1097
  })

  it('enriches items with name and price from catalogue', () => {
    const items: CartItem[] = [{ productId: 'tiger-keychain', quantity: 3 }]
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, items)
    expect(row.items).toHaveLength(1)
    expect(row.items[0]).toEqual({
      productId: 'tiger-keychain',
      name: 'Tiger Enamel Keychain',
      quantity: 3,
      price: 299,
    })
  })

  it('silently drops items whose productId is not in the catalogue', () => {
    const items: CartItem[] = [
      { productId: 'nonexistent-id', quantity: 1 },
      { productId: 'tiger-keychain', quantity: 1 },
    ]
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, items)
    expect(row.items).toHaveLength(1)
    expect(row.items[0].productId).toBe('tiger-keychain')
  })

  it('stores the Razorpay IDs', () => {
    const row = buildOrderRow('order_abc', 'pay_xyz', mockAddress, [])
    expect(row.razorpay_order_id).toBe('order_abc')
    expect(row.razorpay_payment_id).toBe('pay_xyz')
  })
})
```

- [ ] **Step 3: Run to verify the tests fail**

```bash
npx jest --testPathPattern="verify.test" --no-coverage
```

Expected: `buildOrderRow` tests all fail with `SyntaxError` or `buildOrderRow is not a function` — the export doesn't exist yet.

---

## Task 6: Update `src/app/api/checkout/verify/route.ts`

**Files:**
- Modify: `src/app/api/checkout/verify/route.ts`

Replace the entire file with the following:

- [ ] **Step 1: Write the new route**

```ts
import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabase } from '@/lib/supabase'
import { products } from '@/lib/products'
import type { CartItem, AddressForm } from '@/types'

interface OrderRow {
  razorpay_order_id: string
  razorpay_payment_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  address: { address1: string; address2: string; city: string; state: string; pincode: string }
  items: Array<{ productId: string; name: string; quantity: number; price: number }>
  total_inr: number
}

export function buildOrderRow(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  address: AddressForm,
  items: CartItem[]
): OrderRow {
  const lineItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (!product) return null
      return { productId: item.productId, name: product.name, quantity: item.quantity, price: product.price }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)

  return {
    razorpay_order_id,
    razorpay_payment_id,
    customer_name: address.fullName,
    customer_email: address.email,
    customer_phone: address.phone,
    address: {
      address1: address.address1,
      address2: address.address2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
    items: lineItems,
    total_inr: lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      razorpay_order_id: string
      razorpay_payment_id: string
      razorpay_signature: string
      address: AddressForm
      items: CartItem[]
    }
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, address, items } = body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !address || !items) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 })
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(payload)
      .digest('hex')

    if (expected !== razorpay_signature) {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 })
    }

    const row = buildOrderRow(razorpay_order_id, razorpay_payment_id, address, items)
    const { error } = await supabase.from('orders').insert(row)
    if (error) {
      console.error('supabase insert error', error)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('verify error', err)
    return NextResponse.json({ success: false, error: 'Verification failed' }, { status: 500 })
  }
}
```

- [ ] **Step 2: Run the tests to verify they pass**

```bash
npx jest --testPathPattern="verify.test" --no-coverage
```

Expected: all 9 tests pass (5 existing HMAC tests + 5 new `buildOrderRow` tests).

- [ ] **Step 3: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/checkout/verify/route.ts src/app/api/checkout/__tests__/verify.test.ts
git commit -m "feat: persist order to Supabase after payment verification"
```

---

## Task 7: Update `src/app/checkout/page.tsx`

**Files:**
- Modify: `src/app/checkout/page.tsx:99-103`

The `handler` callback calls `POST /api/checkout/verify`. It currently sends only the three Razorpay fields. Add `address` (already in `form` state) and `items` (already in cart store `items`).

- [ ] **Step 1: Find the verify fetch call**

Locate this block (around line 99):

```ts
const verifyRes = await fetch('/api/checkout/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(response),
})
```

- [ ] **Step 2: Expand the body**

Replace it with:

```ts
const verifyRes = await fetch('/api/checkout/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ ...response, address: form, items }),
})
```

`form` is the `AddressForm` state already in scope. `items` is the cart items array from `useCartStore`, already in scope as a destructured variable.

- [ ] **Step 3: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Run full test suite**

```bash
npx jest --no-coverage
```

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/app/checkout/page.tsx
git commit -m "feat: send address and items to verify endpoint for order storage"
```

---

## Task 8: Smoke test end-to-end

**Files:** None — manual browser test.

- [ ] **Step 1: Start the dev server**

```bash
npm run dev
```

- [ ] **Step 2: Complete a test payment**

1. Add any product to cart
2. Go to `/checkout`
3. Fill in the address form
4. Click **Pay** — the Razorpay modal opens (use test card: `4111 1111 1111 1111`, any future expiry, any CVV)
5. Complete payment

- [ ] **Step 3: Verify the order landed in Supabase**

In the Supabase dashboard, go to **Table Editor → orders**. You should see one new row with:
- `razorpay_order_id` and `razorpay_payment_id` filled in
- `customer_name`, `customer_email`, `customer_phone` matching what you typed
- `address` and `items` as JSON objects
- `total_inr` matching the cart total
