# OjasCollection E-Commerce Website — Design Spec
**Date:** 2026-06-05  
**Status:** Approved

---

## Overview

A full-featured e-commerce website for OjasCollection — a premium Indian devotional/spiritual products brand selling jewellery, home décor, and ornamental art. Built with Next.js 14, styled with Tailwind CSS, and integrated with Razorpay for secure payments.

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| State | Zustand (cart store) |
| Payments | Razorpay |
| Fonts | Cormorant Garamond (headings) + Inter (body) |
| Images | Next.js `<Image>` (optimised), sourced from `/public/products/` |

---

## Design System

**Theme:** Mystical Dark

- **Background:** `linear-gradient(135deg, #2d1b00, #1a0a2e)` — deep amber-brown to deep indigo
- **Surface cards:** `rgba(255,255,255,0.06)` with `border: 1px solid rgba(255,215,0,0.2)`
- **Accent gradient:** `linear-gradient(90deg, #ffd700, #ff8c00)` (gold → amber)
- **Text primary:** `#fff8e7` (warm cream)
- **Text secondary:** `rgba(255,215,0,0.7)`
- **Product card image frame:** white bg image centered in `bg-amber-50/10` container with inner glow `shadow-[inset_0_0_20px_rgba(255,215,0,0.08)]` — makes white-background product photos read as intentional spotlight frames

**Typography:**
- Headings: Cormorant Garamond, weights 300/400
- Body/UI: Inter, weights 400/500
- Letter-spacing on labels/CTAs: `tracking-widest` (uppercase)

---

## Product Catalogue

Products are defined in a static data file (`/lib/products.ts`). No CMS or database — data lives in code for simplicity.

**Categories:**
1. **Jewellery** — Hare Krishna gold cuff bangle, gold ring with green gemstone
2. **Home Décor** — Radha-Krishna temple lamp, tealight holder with deity figure
3. **Ornaments & Art** — Radha-Krishna pendant, Durga peepal leaf sculpture, framed Ganesh artwork

Each product has: `id`, `slug`, `name`, `category`, `price` (INR), `description`, `images[]`, `inStock`.

---

## Pages & Routes

### `/` — Home
- **Split hero:** left = tagline ("Illuminate Your Space") + CTA button; right = hero product image (large lamp or sculpture)
- **Category tiles:** 3 tiles (Jewellery / Home Décor / Ornaments & Art) linking to `/shop?category=X`
- **Masonry product grid:** all products in a CSS masonry/Pinterest-style layout using `columns-2 md:columns-3`
- **Footer:** brand name, tagline, contact email

### `/shop` — Catalogue
- Filter bar: category tabs + search input
- Responsive product grid (2 cols mobile, 3 cols desktop)
- Each card: product image, name, price, "Add to Cart" button

### `/shop/[slug]` — Product Detail
- Large product image (with thumbnail strip if multiple images)
- Name, category badge, price in INR
- Description paragraph
- Quantity selector + "Add to Cart" CTA
- "You may also like" row (same category)

### `/cart` — Cart Drawer (slide-over)
- Triggered from nav cart icon — slides in from right as overlay (not a separate page)
- Line items: image, name, quantity +/−, remove
- Subtotal + "Proceed to Checkout" button

### `/checkout` — Checkout (3-step page)
**Step 1 — Address**
- Fields: Full name, email, phone, address line 1, address line 2, city, state, pincode
- Client-side validation (required fields, email format, 10-digit phone, 6-digit pincode)

**Step 2 — Payment**
- Summary of order (items + total)
- "Pay ₹X with Razorpay" button
- Triggers: `POST /api/checkout/create-order` → server creates Razorpay order → client opens Razorpay modal

**Step 3 — Confirmation**
- Shown after Razorpay success callback + server-side signature verification (`POST /api/checkout/verify`)
- Order ID displayed, cart cleared

---

## API Routes

### `POST /api/checkout/create-order`
- Receives: `{ amount: number, currency: 'INR', receipt: string }`
- Server creates Razorpay order using `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` env vars
- Returns: `{ orderId, amount, currency }`
- Amount is validated server-side against cart contents to prevent tampering

### `POST /api/checkout/verify`
- Receives: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`
- Verifies HMAC-SHA256 signature using `RAZORPAY_KEY_SECRET`
- Returns: `{ success: true }` or `{ success: false, error }`
- Cart cleared only after successful verification

---

## Cart State (Zustand)

```ts
interface CartItem { productId: string; quantity: number }
interface CartStore {
  items: CartItem[]
  add(productId: string): void
  remove(productId: string): void
  updateQty(productId: string, qty: number): void
  clear(): void
  total(products: Product[]): number
}
```

Persisted to `localStorage` via Zustand `persist` middleware.

---

## Security

- Razorpay `KEY_SECRET` never exposed to client — only used in API routes
- Server-side order amount validation (cart total recomputed from product data, not from client)
- Signature verification before any order confirmation
- No user accounts or stored payment data

---

## File Structure

```
E:/ojascollection/
├── public/
│   └── products/          ← copied product images (renamed slugs)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx           ← Home
│   │   ├── shop/
│   │   │   ├── page.tsx       ← Catalogue
│   │   │   └── [slug]/page.tsx ← Product Detail
│   │   ├── checkout/page.tsx
│   │   └── api/
│   │       └── checkout/
│   │           ├── create-order/route.ts
│   │           └── verify/route.ts
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── CartDrawer.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   └── CheckoutSteps.tsx
│   ├── lib/
│   │   ├── products.ts        ← static product catalogue
│   │   └── cart-store.ts      ← Zustand store
│   └── types/index.ts
├── .env.local                 ← RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
└── tailwind.config.ts
```

---

## Environment Variables

```
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...   ← client needs key_id only (not secret)
```
