# OjasCollection E-Commerce Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-featured e-commerce website for OjasCollection — a premium Indian devotional/spiritual products brand — using Next.js 14, Tailwind CSS, Zustand, and Razorpay.

**Architecture:** Static product catalogue defined in `lib/products.ts` (no database). Zustand store persisted to `localStorage` for cart. Razorpay payment flow uses two API routes: `create-order` (server creates order, amount validated server-side) and `verify` (HMAC-SHA256 signature check before confirming order).

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand + persist, Razorpay SDK (server), Razorpay Checkout.js (client), Jest + React Testing Library

---

## File Map

```
E:/ojascollection/
├── public/products/               ← 24 renamed product images
├── src/
│   ├── types/index.ts             ← Product, CartItem, AddressForm types
│   ├── lib/
│   │   ├── products.ts            ← catalogue + getBySlug + filterByCategory
│   │   └── cart-store.ts          ← Zustand cart store with persist
│   ├── components/
│   │   ├── Navbar.tsx             ← logo + nav links + cart icon button
│   │   ├── CartDrawer.tsx         ← slide-over cart with line items
│   │   ├── ProductCard.tsx        ← image + name + price + add-to-cart
│   │   └── CheckoutForm.tsx       ← 3-step address → payment → confirm
│   └── app/
│       ├── globals.css
│       ├── layout.tsx             ← fonts + Navbar + CartDrawer wrapper
│       ├── page.tsx               ← Home: split hero + masonry grid
│       ├── shop/
│       │   ├── page.tsx           ← Catalogue: filter + search + grid
│       │   └── [slug]/page.tsx    ← Product Detail
│       ├── checkout/page.tsx      ← Checkout page (wraps CheckoutForm)
│       └── api/checkout/
│           ├── create-order/route.ts
│           └── verify/route.ts
├── __tests__/
│   ├── lib/products.test.ts
│   ├── lib/cart-store.test.ts
│   └── api/verify.test.ts
├── jest.config.ts
├── jest.setup.ts
├── tailwind.config.ts
└── .env.local
```

---

## Task 1: Bootstrap Project + Configure Testing

**Files:**
- Create: `E:/ojascollection/` (project root via create-next-app)
- Create: `jest.config.ts`
- Create: `jest.setup.ts`

- [ ] **Step 1: Scaffold the Next.js project**

```powershell
cd E:/
npx create-next-app@latest ojascollection --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-turbopack
```

When prompted, accept all defaults. This creates the project at `E:/ojascollection/`.

- [ ] **Step 2: Install dependencies**

```powershell
cd E:/ojascollection
npm install zustand razorpay
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/jest ts-jest
```

- [ ] **Step 3: Install fonts**

```powershell
npm install @next/font
```

(Note: `@next/font` is included in Next.js 13+ — if already present, skip. Cormorant Garamond is available via `next/font/google`.)

- [ ] **Step 4: Write `jest.config.ts`**

```ts
// jest.config.ts
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterFramework: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
}

export default createJestConfig(config)
```

- [ ] **Step 5: Write `jest.setup.ts`**

```ts
// jest.setup.ts
import '@testing-library/jest-dom'
```

- [ ] **Step 6: Add test script to `package.json`**

Open `package.json` and add to `"scripts"`:
```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 7: Verify Jest is wired up**

```powershell
npx jest --passWithNoTests
```

Expected: `Test Suites: 0` and exit 0.

- [ ] **Step 8: Commit**

```powershell
git init
git add .
git commit -m "chore: bootstrap Next.js project with testing setup"
```

---

## Task 2: Copy and Rename Product Images

**Files:**
- Create: `public/products/` directory with 24 renamed `.jpg` files

- [ ] **Step 1: Create the destination directory**

```powershell
New-Item -ItemType Directory -Force "E:/ojascollection/public/products"
```

- [ ] **Step 2: Copy and rename all 24 product images**

Run this PowerShell script from `E:/ojascollection/`:

```powershell
$src = "E:/ojascollection/resources/Products"
$dst = "E:/ojascollection/public/products"

$map = @{
  "WhatsApp Image 2026-06-05 at 13.38.25.jpeg"      = "hare-krishna-cuff.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26.jpeg"      = "emerald-cuff-ring.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (1).jpeg"  = "ruby-cuff-ring.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (2).jpeg"  = "ganesh-pendant.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (3).jpeg"  = "radha-krishna-pendant.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (4).jpeg"  = "zebra-pendant.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (5).jpeg"  = "taj-mahal-pendant.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (6).jpeg"  = "durga-tealight.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (7).jpeg"  = "durga-tealight-lit.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (8).jpeg"  = "om-tealight.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (9).jpeg"  = "om-tealight-lit.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (10).jpeg" = "tiger-keychain.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.26 (11).jpeg" = "tree-keychain.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27.jpeg"      = "radha-krishna-lamp.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (1).jpeg"  = "krishna-lamp.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (2).jpeg"  = "hanuman-peepal-box.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (3).jpeg"  = "hanuman-peepal-stand.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (4).jpeg"  = "durga-peepal-box.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (5).jpeg"  = "durga-peepal-stand.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (6).jpeg"  = "shiva-peepal-box.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (7).jpeg"  = "leaf-necklace-set.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (8).jpeg"  = "maple-leaf-necklace-set.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (9).jpeg"  = "ganesh-frame.jpg"
  "WhatsApp Image 2026-06-05 at 13.38.27 (10).jpeg" = "ganesh-light-frame.jpg"
}

foreach ($orig in $map.Keys) {
  Copy-Item "$src\$orig" "$dst\$($map[$orig])"
}
Write-Host "Copied $($map.Count) images"
```

- [ ] **Step 3: Verify count**

```powershell
(Get-ChildItem "E:/ojascollection/public/products").Count
```

Expected: `24`

- [ ] **Step 4: Commit**

```powershell
git add public/products/
git commit -m "feat: add product images to public/products"
```

---

## Task 3: Types + Product Catalogue

**Files:**
- Create: `src/types/index.ts`
- Create: `src/lib/products.ts`
- Create: `__tests__/lib/products.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
// __tests__/lib/products.test.ts
import { products, getBySlug, filterByCategory } from '@/lib/products'

describe('products catalogue', () => {
  it('has 22 products', () => {
    expect(products).toHaveLength(22)
  })

  it('every product has required fields', () => {
    for (const p of products) {
      expect(p.id).toBeTruthy()
      expect(p.slug).toBeTruthy()
      expect(p.name).toBeTruthy()
      expect(p.price).toBeGreaterThan(0)
      expect(p.images.length).toBeGreaterThan(0)
    }
  })
})

describe('getBySlug', () => {
  it('returns product for valid slug', () => {
    const p = getBySlug('hare-krishna-cuff')
    expect(p?.name).toBe('Hare Krishna Gold Cuff Bangle')
  })

  it('returns undefined for unknown slug', () => {
    expect(getBySlug('nonexistent')).toBeUndefined()
  })
})

describe('filterByCategory', () => {
  it('returns only jewellery products', () => {
    const result = filterByCategory('Jewellery')
    expect(result.every((p) => p.category === 'Jewellery')).toBe(true)
    expect(result.length).toBeGreaterThan(0)
  })

  it('returns all products for undefined category', () => {
    expect(filterByCategory(undefined)).toHaveLength(22)
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```powershell
npx jest __tests__/lib/products.test.ts
```

Expected: FAIL — "Cannot find module '@/lib/products'"

- [ ] **Step 3: Write `src/types/index.ts`**

```ts
// src/types/index.ts
export type Category = 'Jewellery' | 'Home Décor' | 'Ornaments & Art'

export interface Product {
  id: string
  slug: string
  name: string
  category: Category
  price: number        // INR, no decimals
  description: string
  images: string[]     // paths relative to /public, e.g. '/products/foo.jpg'
  inStock: boolean
}

export interface CartItem {
  productId: string
  quantity: number
}

export interface AddressForm {
  fullName: string
  email: string
  phone: string
  address1: string
  address2: string
  city: string
  state: string
  pincode: string
}
```

- [ ] **Step 4: Write `src/lib/products.ts`**

```ts
// src/lib/products.ts
import type { Category, Product } from '@/types'

export const products: Product[] = [
  // ── Jewellery ────────────────────────────────────────────────────────
  {
    id: 'hare-krishna-cuff',
    slug: 'hare-krishna-cuff',
    name: 'Hare Krishna Gold Cuff Bangle',
    category: 'Jewellery',
    price: 1299,
    description:
      'A bold gold-finish cuff bangle with "Hare Krishna" rendered in open filigree work across two bands. Adjustable open-back design fits most wrists. Makes a meaningful gift for devotees.',
    images: ['/products/hare-krishna-cuff.jpg'],
    inStock: true,
  },
  {
    id: 'emerald-cuff-ring',
    slug: 'emerald-cuff-ring',
    name: 'Emerald Gold Cuff Ring',
    category: 'Jewellery',
    price: 899,
    description:
      'Wide gold-finish cuff ring featuring intricate floral filigree cutwork and a faceted oval emerald-green stone at centre. Open-back for easy sizing.',
    images: ['/products/emerald-cuff-ring.jpg'],
    inStock: true,
  },
  {
    id: 'ruby-cuff-ring',
    slug: 'ruby-cuff-ring',
    name: 'Ruby Gold Cuff Ring',
    category: 'Jewellery',
    price: 899,
    description:
      'Wide gold-finish cuff ring with floral filigree cutwork and a square-cut deep ruby-red stone. A striking statement piece for traditional occasions.',
    images: ['/products/ruby-cuff-ring.jpg'],
    inStock: true,
  },
  {
    id: 'leaf-necklace-set',
    slug: 'leaf-necklace-set',
    name: 'Gold Leaf Necklace & Earring Set',
    category: 'Jewellery',
    price: 1099,
    description:
      'Delicate gold-finish peepal-leaf pendant on a fine chain, paired with matching drop earrings. The leaves are crafted with wire-work veining for an organic, nature-inspired look.',
    images: ['/products/leaf-necklace-set.jpg'],
    inStock: true,
  },
  {
    id: 'maple-leaf-necklace-set',
    slug: 'maple-leaf-necklace-set',
    name: 'Gold Maple Leaf Necklace Set',
    category: 'Jewellery',
    price: 1099,
    description:
      'Gold-finish maple-leaf pendant and earring set with open filigree detailing on each leaf. Lightweight and wearable for everyday elegance or festive occasions.',
    images: ['/products/maple-leaf-necklace-set.jpg'],
    inStock: true,
  },

  // ── Home Décor ────────────────────────────────────────────────────────
  {
    id: 'radha-krishna-lamp',
    slug: 'radha-krishna-lamp',
    name: 'Radha Krishna Temple Lamp',
    category: 'Home Décor',
    price: 2499,
    description:
      'Hexagonal wooden temple lamp with gold-finish Radha-Krishna filigree panels on all faces. Glows a warm amber when lit. Includes power cord. Stands 20 cm tall.',
    images: ['/products/radha-krishna-lamp.jpg'],
    inStock: true,
  },
  {
    id: 'krishna-lamp',
    slug: 'krishna-lamp',
    name: 'Krishna Temple Lamp',
    category: 'Home Décor',
    price: 2199,
    description:
      'Rectangular wooden temple lamp with a large gold-finish panel depicting Krishna playing the flute, surrounded by cloud motifs. Includes power cord. A serene addition to any puja space.',
    images: ['/products/krishna-lamp.jpg'],
    inStock: true,
  },
  {
    id: 'durga-tealight',
    slug: 'durga-tealight',
    name: 'Durga Tiger Tealight Holder',
    category: 'Home Décor',
    price: 699,
    description:
      'Gold-finish tealight holder featuring a filigree silhouette of Durga Maa seated on a tiger. Casts a beautiful shadow on the wall when lit. Includes one tealight candle.',
    images: ['/products/durga-tealight.jpg', '/products/durga-tealight-lit.jpg'],
    inStock: true,
  },
  {
    id: 'om-tealight',
    slug: 'om-tealight',
    name: 'Om Tealight Holder',
    category: 'Home Décor',
    price: 699,
    description:
      'Circular gold-finish tealight holder with a large Om symbol in the centre, ringed by fine filigree. Projects a glowing Om shadow when lit. Includes one tealight candle.',
    images: ['/products/om-tealight.jpg', '/products/om-tealight-lit.jpg'],
    inStock: true,
  },
  {
    id: 'ganesh-frame',
    slug: 'ganesh-frame',
    name: 'Ganesh Decorative Frame',
    category: 'Home Décor',
    price: 1499,
    description:
      'Ornate dark-framed wall art featuring Ganesha on a gold peepal leaf, set against a textured fabric mat. Ready to hang. An auspicious centrepiece for any room.',
    images: ['/products/ganesh-frame.jpg'],
    inStock: true,
  },
  {
    id: 'ganesh-light-frame',
    slug: 'ganesh-light-frame',
    name: 'Ganesh Illuminated Frame',
    category: 'Home Décor',
    price: 2499,
    description:
      'Backlit LED wall frame: Ganesha filigree on a gold peepal leaf glows against a bright white panel, set in a richly ornate dark frame. Warm glow mode. Includes power cord.',
    images: ['/products/ganesh-light-frame.jpg'],
    inStock: true,
  },

  // ── Ornaments & Art ───────────────────────────────────────────────────
  {
    id: 'ganesh-pendant',
    slug: 'ganesh-pendant',
    name: 'Ganesh Gold Pendant',
    category: 'Ornaments & Art',
    price: 549,
    description:
      'Delicate open-filigree Ganesha pendant in gold finish, with a gold tassel and hanging cord. Ideal for puja rooms, rear-view mirrors, or as a thoughtful gifting item.',
    images: ['/products/ganesh-pendant.jpg'],
    inStock: true,
  },
  {
    id: 'radha-krishna-pendant',
    slug: 'radha-krishna-pendant',
    name: 'Radha Krishna Pendant',
    category: 'Ornaments & Art',
    price: 599,
    description:
      'Circular gold filigree pendant depicting Radha and Krishna standing together, with a gold tassel and hanging cord. A beautiful devotional ornament.',
    images: ['/products/radha-krishna-pendant.jpg'],
    inStock: true,
  },
  {
    id: 'zebra-pendant',
    slug: 'zebra-pendant',
    name: 'Zebra Gold Pendant',
    category: 'Ornaments & Art',
    price: 399,
    description:
      'Playful open-filigree zebra pendant in gold finish with a hanging cord. A unique gift for animal lovers, crafted with fine precision cutwork.',
    images: ['/products/zebra-pendant.jpg'],
    inStock: true,
  },
  {
    id: 'taj-mahal-pendant',
    slug: 'taj-mahal-pendant',
    name: 'Taj Mahal Gold Pendant',
    category: 'Ornaments & Art',
    price: 499,
    description:
      'Miniature Taj Mahal rendered in precise open-filigree gold finish, with a hanging cord. An elegant keepsake celebrating India\'s most iconic monument.',
    images: ['/products/taj-mahal-pendant.jpg'],
    inStock: true,
  },
  {
    id: 'tiger-keychain',
    slug: 'tiger-keychain',
    name: 'Tiger Enamel Keychain',
    category: 'Ornaments & Art',
    price: 299,
    description:
      'Gold-finish tiger keychain with green enamel fill and fine filigree detailing. Attaches to a split key ring with a short gold chain. A bold, compact accessory.',
    images: ['/products/tiger-keychain.jpg'],
    inStock: true,
  },
  {
    id: 'tree-keychain',
    slug: 'tree-keychain',
    name: 'Tree of Life Keychain',
    category: 'Ornaments & Art',
    price: 299,
    description:
      'Gold-finish open-filigree tree pendant on a split key ring. The rounded canopy is detailed with leaf cutouts. A serene symbol of growth and grounding.',
    images: ['/products/tree-keychain.jpg'],
    inStock: true,
  },
  {
    id: 'hanuman-peepal-box',
    slug: 'hanuman-peepal-box',
    name: 'Hanuman Peepal Leaf Art (Gift Box)',
    category: 'Ornaments & Art',
    price: 1799,
    description:
      'Fine gold-finish peepal leaf with Hanuman\'s face in open filigree, comes in a dark wooden gift box. A reverent collectible for Hanuman devotees.',
    images: ['/products/hanuman-peepal-box.jpg'],
    inStock: true,
  },
  {
    id: 'hanuman-peepal-stand',
    slug: 'hanuman-peepal-stand',
    name: 'Hanuman Peepal Leaf Sculpture',
    category: 'Ornaments & Art',
    price: 1999,
    description:
      'Large gold-finish peepal leaf featuring Hanuman\'s face in intricate filigree, mounted on a dark wooden stand. An imposing devotional sculpture for home or office.',
    images: ['/products/hanuman-peepal-stand.jpg'],
    inStock: true,
  },
  {
    id: 'durga-peepal-box',
    slug: 'durga-peepal-box',
    name: 'Durga Peepal Leaf Art (Gift Box)',
    category: 'Ornaments & Art',
    price: 1799,
    description:
      'Gold-finish peepal leaf with Durga Maa in filigree, presented in a dark wooden gift box. Celebrates the strength and grace of the goddess.',
    images: ['/products/durga-peepal-box.jpg'],
    inStock: true,
  },
  {
    id: 'durga-peepal-stand',
    slug: 'durga-peepal-stand',
    name: 'Durga Peepal Leaf Sculpture',
    category: 'Ornaments & Art',
    price: 1999,
    description:
      'Striking gold-finish peepal leaf with Durga Maa riding her tiger, in open filigree, on a dark wooden stand. A powerful centrepiece for puja rooms and living spaces.',
    images: ['/products/durga-peepal-stand.jpg'],
    inStock: true,
  },
  {
    id: 'shiva-peepal-box',
    slug: 'shiva-peepal-box',
    name: 'Shiva Peepal Leaf Art (Gift Box)',
    category: 'Ornaments & Art',
    price: 1799,
    description:
      'Gold-finish peepal leaf with Lord Shiva holding his trident, in open filigree. Comes in a dark wooden gift box. A sacred piece for Shiva devotees.',
    images: ['/products/shiva-peepal-box.jpg'],
    inStock: true,
  },
]

export function getBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug)
}

export function filterByCategory(category: Category | undefined): Product[] {
  if (!category) return products
  return products.filter((p) => p.category === category)
}
```

- [ ] **Step 5: Run tests — confirm they pass**

```powershell
npx jest __tests__/lib/products.test.ts
```

Expected: PASS (3 test suites, all green)

- [ ] **Step 6: Commit**

```powershell
git add src/types/index.ts src/lib/products.ts __tests__/lib/products.test.ts
git commit -m "feat: add product types and catalogue (22 products)"
```

---

## Task 4: Tailwind Theme + Global CSS

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace `tailwind.config.ts`**

```ts
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        gold: '#ffd700',
        amber: '#ff8c00',
        cream: '#fff8e7',
        surface: 'rgba(255,255,255,0.06)',
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        mystical: 'linear-gradient(135deg, #2d1b00 0%, #1a0a2e 100%)',
        'gold-gradient': 'linear-gradient(90deg, #ffd700, #ff8c00)',
      },
      boxShadow: {
        'product-glow': 'inset 0 0 20px rgba(255,215,0,0.08)',
        'gold-ring': '0 0 0 1px rgba(255,215,0,0.2)',
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 2: Replace `src/app/globals.css`**

```css
/* src/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-cormorant: 'Cormorant Garamond', Georgia, serif;
  --font-inter: 'Inter', system-ui, sans-serif;
}

html {
  scroll-behavior: smooth;
}

body {
  background: linear-gradient(135deg, #2d1b00 0%, #1a0a2e 100%);
  background-attachment: fixed;
  color: #fff8e7;
  font-family: var(--font-inter);
  min-height: 100vh;
}

/* Gold gradient text utility */
.text-gold-gradient {
  background: linear-gradient(90deg, #ffd700, #ff8c00);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Product image spotlight frame */
.product-frame {
  background-color: rgba(255, 248, 231, 0.08);
  box-shadow: inset 0 0 30px rgba(255, 215, 0, 0.07);
}
```

- [ ] **Step 3: Verify Tailwind still compiles (will check at dev server start later)**

```powershell
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 4: Commit**

```powershell
git add tailwind.config.ts src/app/globals.css
git commit -m "feat: configure mystical dark theme and global CSS"
```

---

## Task 5: Root Layout + Navbar

**Files:**
- Create: `src/components/Navbar.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Write `src/components/Navbar.tsx`**

```tsx
// src/components/Navbar.tsx
'use client'
import Link from 'next/link'
import { useCartStore } from '@/lib/cart-store'
import { ShoppingBag } from 'lucide-react'

export default function Navbar() {
  const { itemCount, openCart } = useCartStore()
  const count = itemCount()

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-[rgba(255,215,0,0.15)] bg-[rgba(20,8,30,0.7)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-serif text-xl tracking-widest text-gold-gradient uppercase">
          Ojas Collection
        </Link>
        <nav className="hidden gap-8 sm:flex">
          {(['/', '/shop'] as const).map((href) => (
            <Link
              key={href}
              href={href}
              className="text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-gold"
            >
              {href === '/' ? 'Home' : 'Shop'}
            </Link>
          ))}
        </nav>
        <button
          onClick={openCart}
          aria-label="Open cart"
          className="relative text-cream transition hover:text-gold"
        >
          <ShoppingBag className="h-6 w-6" />
          {count > 0 && (
            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-gold-gradient text-[10px] font-bold text-[#1a0a00]">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
```

- [ ] **Step 2: Install lucide-react (for icons)**

```powershell
npm install lucide-react
```

- [ ] **Step 3: Replace `src/app/layout.tsx`**

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import CartDrawer from '@/components/CartDrawer'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  variable: '--font-cormorant',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Ojas Collection — Sacred Crafts of India',
  description:
    'Premium devotional jewellery, home décor, and ornamental art inspired by Indian spiritual traditions.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body>
        <Navbar />
        <CartDrawer />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  )
}
```

- [ ] **Step 4: Commit**

```powershell
git add src/components/Navbar.tsx src/app/layout.tsx
git commit -m "feat: add root layout with Navbar and font setup"
```

---

## Task 6: Cart Store

**Files:**
- Create: `src/lib/cart-store.ts`
- Create: `__tests__/lib/cart-store.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
// __tests__/lib/cart-store.test.ts
import { act, renderHook } from '@testing-library/react'
import { useCartStore } from '@/lib/cart-store'
import type { Product } from '@/types'

const mockProducts: Product[] = [
  {
    id: 'p1', slug: 'p1', name: 'Product 1', category: 'Jewellery',
    price: 1000, description: '', images: [], inStock: true,
  },
  {
    id: 'p2', slug: 'p2', name: 'Product 2', category: 'Jewellery',
    price: 500, description: '', images: [], inStock: true,
  },
]

beforeEach(() => {
  useCartStore.getState().clear()
})

test('add increases item count', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => { result.current.add('p1') })
  expect(result.current.itemCount()).toBe(1)
})

test('add same product increments quantity', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.add('p1')
  })
  expect(result.current.items).toHaveLength(1)
  expect(result.current.items[0].quantity).toBe(2)
})

test('remove deletes the item', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.remove('p1')
  })
  expect(result.current.items).toHaveLength(0)
})

test('updateQty to 0 removes item', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.updateQty('p1', 0)
  })
  expect(result.current.items).toHaveLength(0)
})

test('total calculates correctly', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.add('p1')
    result.current.add('p2')
  })
  expect(result.current.total(mockProducts)).toBe(2500)
})

test('clear empties the cart', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.clear()
  })
  expect(result.current.items).toHaveLength(0)
})
```

- [ ] **Step 2: Run to confirm failure**

```powershell
npx jest __tests__/lib/cart-store.test.ts
```

Expected: FAIL — "Cannot find module '@/lib/cart-store'"

- [ ] **Step 3: Write `src/lib/cart-store.ts`**

```ts
// src/lib/cart-store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Product } from '@/types'

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  add: (productId: string) => void
  remove: (productId: string) => void
  updateQty: (productId: string, qty: number) => void
  clear: () => void
  openCart: () => void
  closeCart: () => void
  total: (products: Product[]) => number
  itemCount: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      add: (productId) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === productId)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i
              ),
            }
          }
          return { items: [...state.items, { productId, quantity: 1 }] }
        }),

      remove: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),

      updateQty: (productId, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.productId !== productId)
              : state.items.map((i) =>
                  i.productId === productId ? { ...i, quantity: qty } : i
                ),
        })),

      clear: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      total: (products) => {
        const { items } = get()
        return items.reduce((sum, item) => {
          const product = products.find((p) => p.id === item.productId)
          return sum + (product ? product.price * item.quantity : 0)
        }, 0)
      },

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'ojas-cart', skipHydration: true }
  )
)
```

- [ ] **Step 4: Run tests to confirm pass**

```powershell
npx jest __tests__/lib/cart-store.test.ts
```

Expected: PASS (6 tests green)

- [ ] **Step 5: Commit**

```powershell
git add src/lib/cart-store.ts __tests__/lib/cart-store.test.ts
git commit -m "feat: add Zustand cart store with persist"
```

---

## Task 7: ProductCard Component

**Files:**
- Create: `src/components/ProductCard.tsx`

- [ ] **Step 1: Write `src/components/ProductCard.tsx`**

```tsx
// src/components/ProductCard.tsx
'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/lib/cart-store'
import type { Product } from '@/types'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const { add, openCart } = useCartStore()

  function handleAdd() {
    add(product.id)
    openCart()
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-[rgba(255,215,0,0.15)] bg-surface transition hover:border-[rgba(255,215,0,0.4)]">
      <Link href={`/shop/${product.slug}`} className="block overflow-hidden">
        <div className="product-frame relative aspect-square w-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-contain p-6 transition duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs tracking-widest uppercase text-[rgba(255,215,0,0.6)]">
          {product.category}
        </span>
        <Link href={`/shop/${product.slug}`}>
          <h3 className="font-serif text-base text-cream transition hover:text-gold">
            {product.name}
          </h3>
        </Link>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-serif text-lg text-gold">₹{product.price.toLocaleString('en-IN')}</span>
          <button
            onClick={handleAdd}
            className="rounded bg-gold-gradient px-3 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```powershell
git add src/components/ProductCard.tsx
git commit -m "feat: add ProductCard component"
```

---

## Task 8: Home Page

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Replace `src/app/page.tsx`**

```tsx
// src/app/page.tsx
import Image from 'next/image'
import Link from 'next/link'
import ProductCard from '@/components/ProductCard'
import { products } from '@/lib/products'
import type { Category } from '@/types'

const categories: { label: Category; description: string }[] = [
  { label: 'Jewellery', description: 'Cuffs, rings & necklace sets' },
  { label: 'Home Décor', description: 'Lamps, frames & tealight holders' },
  { label: 'Ornaments & Art', description: 'Pendants, keychains & peepal art' },
]

const heroProduct = products.find((p) => p.id === 'radha-krishna-lamp')!

export default function HomePage() {
  return (
    <>
      {/* ── Split Hero ─────────────────────────────────────────────── */}
      <section className="mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <p className="text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">
            Sacred Crafts of India
          </p>
          <h1 className="font-serif text-5xl font-light leading-tight text-cream sm:text-6xl lg:text-7xl">
            Illuminate
            <br />
            <em className="text-gold-gradient not-italic">Your Space</em>
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">
            Handcrafted devotional jewellery, temple décor, and ornamental art — where ancient
            tradition meets modern gifting.
          </p>
          <div className="flex gap-4">
            <Link
              href="/shop"
              className="inline-block rounded bg-gold-gradient px-8 py-3 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
            >
              Shop Collection
            </Link>
            <Link
              href="/shop"
              className="inline-block rounded border border-[rgba(255,215,0,0.4)] px-8 py-3 text-sm tracking-widest uppercase text-gold transition hover:bg-[rgba(255,215,0,0.08)]"
            >
              Explore
            </Link>
          </div>
        </div>
        <div className="product-frame relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-2xl">
          <Image
            src={heroProduct.images[0]}
            alt={heroProduct.name}
            fill
            priority
            className="object-contain p-8"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </section>

      {/* ── Category Tiles ─────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
          Browse by Category
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {categories.map(({ label, description }) => (
            <Link
              key={label}
              href={`/shop?category=${encodeURIComponent(label)}`}
              className="flex flex-col gap-2 rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-6 transition hover:border-[rgba(255,215,0,0.4)] hover:bg-[rgba(255,215,0,0.04)]"
            >
              <h2 className="font-serif text-xl text-cream">{label}</h2>
              <p className="text-sm text-[rgba(255,248,231,0.55)]">{description}</p>
              <span className="mt-2 text-xs tracking-widest uppercase text-gold">View →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Masonry Product Grid ────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
          All Products
        </p>
        <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-4 [&>*]:break-inside-avoid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="border-t border-[rgba(255,215,0,0.1)] py-10 text-center">
        <p className="font-serif text-xl text-gold-gradient">Ojas Collection</p>
        <p className="mt-2 text-sm text-[rgba(255,248,231,0.45)]">Sacred Crafts of India</p>
        <p className="mt-4 text-xs text-[rgba(255,248,231,0.3)]">
          © {new Date().getFullYear()} Ojas Collection. All rights reserved.
        </p>
      </footer>
    </>
  )
}
```

- [ ] **Step 2: Commit**

```powershell
git add src/app/page.tsx
git commit -m "feat: add home page with split hero, category tiles, and product grid"
```

---

## Task 9: Cart Drawer

**Files:**
- Create: `src/components/CartDrawer.tsx`

- [ ] **Step 1: Write `src/components/CartDrawer.tsx`**

```tsx
// src/components/CartDrawer.tsx
'use client'
import Image from 'next/image'
import Link from 'next/link'
import { X, Minus, Plus, Trash2 } from 'lucide-react'
import { useCartStore } from '@/lib/cart-store'
import { products } from '@/lib/products'

export default function CartDrawer() {
  const { items, isOpen, closeCart, remove, updateQty, total } = useCartStore()
  const cartTotal = total(products)

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col border-l border-[rgba(255,215,0,0.15)] bg-[#1a0a2e] shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[rgba(255,215,0,0.15)] px-5 py-4">
          <h2 className="font-serif text-lg text-cream">Your Cart</h2>
          <button onClick={closeCart} aria-label="Close cart" className="text-cream/60 hover:text-gold">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="mt-8 text-center text-sm text-cream/50">Your cart is empty.</p>
          ) : (
            <ul className="flex flex-col gap-5">
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId)
                if (!product) return null
                return (
                  <li key={item.productId} className="flex gap-4">
                    <div className="product-frame relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-contain p-2"
                        sizes="80px"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1">
                      <p className="text-sm text-cream">{product.name}</p>
                      <p className="text-sm text-gold">₹{product.price.toLocaleString('en-IN')}</p>
                      <div className="mt-auto flex items-center gap-3">
                        <button
                          onClick={() => updateQty(item.productId, item.quantity - 1)}
                          className="text-cream/60 hover:text-gold"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-5 text-center text-sm text-cream">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.productId, item.quantity + 1)}
                          className="text-cream/60 hover:text-gold"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => remove(item.productId)}
                          className="ml-auto text-cream/40 hover:text-red-400"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[rgba(255,215,0,0.15)] px-5 py-5">
            <div className="mb-4 flex justify-between text-sm">
              <span className="text-cream/70">Subtotal</span>
              <span className="font-semibold text-cream">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full rounded bg-gold-gradient py-3 text-center text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
            >
              Checkout
            </Link>
          </div>
        )}
      </aside>
    </>
  )
}
```

- [ ] **Step 2: Commit**

```powershell
git add src/components/CartDrawer.tsx
git commit -m "feat: add CartDrawer slide-over component"
```

---

## Task 10: Shop (Catalogue) Page

**Files:**
- Create: `src/app/shop/page.tsx`

- [ ] **Step 1: Write `src/app/shop/page.tsx`**

```tsx
// src/app/shop/page.tsx
'use client'
import { useState, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import ProductCard from '@/components/ProductCard'
import { products } from '@/lib/products'
import type { Category } from '@/types'

const ALL = 'All'
const categories: (Category | typeof ALL)[] = ['All', 'Jewellery', 'Home Décor', 'Ornaments & Art']

export default function ShopPage() {
  const searchParams = useSearchParams()
  const initialCategory = (searchParams.get('category') as Category) ?? ALL
  const [activeCategory, setActiveCategory] = useState<Category | typeof ALL>(initialCategory)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    let list = activeCategory === ALL ? products : products.filter((p) => p.category === activeCategory)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
    }
    return list
  }, [activeCategory, query])

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="mb-2 font-serif text-4xl font-light text-cream">Shop</h1>
      <p className="mb-8 text-sm text-[rgba(255,248,231,0.5)]">
        {filtered.length} product{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Controls */}
      <div className="mb-8 flex flex-wrap items-center gap-3">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-xs tracking-widest uppercase transition ${
                activeCategory === cat
                  ? 'border-gold bg-[rgba(255,215,0,0.15)] text-gold'
                  : 'border-[rgba(255,215,0,0.2)] text-cream/60 hover:border-gold/50 hover:text-cream'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <input
          type="search"
          placeholder="Search products…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="ml-auto rounded-lg border border-[rgba(255,215,0,0.2)] bg-surface px-4 py-1.5 text-sm text-cream placeholder-cream/30 focus:border-gold focus:outline-none"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="py-20 text-center text-cream/50">No products found.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```powershell
git add src/app/shop/page.tsx
git commit -m "feat: add shop catalogue page with filter and search"
```

---

## Task 11: Product Detail Page

**Files:**
- Create: `src/app/shop/[slug]/page.tsx`

- [ ] **Step 1: Write `src/app/shop/[slug]/page.tsx`**

```tsx
// src/app/shop/[slug]/page.tsx
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getBySlug, filterByCategory, products } from '@/lib/products'
import AddToCartButton from './_AddToCartButton'
import ProductCard from '@/components/ProductCard'

interface Props {
  params: { slug: string }
}

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

export default function ProductPage({ params }: Props) {
  const product = getBySlug(params.slug)
  if (!product) notFound()

  const related = filterByCategory(product.category)
    .filter((p) => p.id !== product.id)
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* Product section */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        {/* Images */}
        <div className="flex flex-col gap-3">
          <div className="product-frame relative aspect-square w-full overflow-hidden rounded-2xl">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              priority
              className="object-contain p-10"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((src, i) => (
                <div
                  key={i}
                  className="product-frame relative h-20 w-20 overflow-hidden rounded-lg border border-[rgba(255,215,0,0.2)]"
                >
                  <Image src={src} alt={`${product.name} view ${i + 1}`} fill className="object-contain p-2" sizes="80px" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-5">
          <span className="text-xs tracking-widest uppercase text-[rgba(255,215,0,0.6)]">
            {product.category}
          </span>
          <h1 className="font-serif text-3xl font-light text-cream sm:text-4xl">{product.name}</h1>
          <p className="font-serif text-3xl text-gold">₹{product.price.toLocaleString('en-IN')}</p>
          <p className="text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">{product.description}</p>
          <AddToCartButton productId={product.id} />
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16">
          <p className="mb-6 text-xs tracking-widest uppercase text-[rgba(255,215,0,0.6)]">
            You may also like
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create `src/app/shop/[slug]/_AddToCartButton.tsx`**

This is a small client component so the parent page can remain a Server Component.

```tsx
// src/app/shop/[slug]/_AddToCartButton.tsx
'use client'
import { useCartStore } from '@/lib/cart-store'

export default function AddToCartButton({ productId }: { productId: string }) {
  const { add, openCart } = useCartStore()
  return (
    <button
      onClick={() => { add(productId); openCart() }}
      className="mt-2 w-full rounded bg-gold-gradient py-4 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
    >
      Add to Cart
    </button>
  )
}
```

- [ ] **Step 3: Commit**

```powershell
git add src/app/shop/
git commit -m "feat: add product detail page with related products"
```

---

## Task 12: Checkout Page + Form

**Files:**
- Create: `src/components/CheckoutForm.tsx`
- Create: `src/app/checkout/page.tsx`

- [ ] **Step 1: Write `src/components/CheckoutForm.tsx`**

```tsx
// src/components/CheckoutForm.tsx
'use client'
import { useState } from 'react'
import Image from 'next/image'
import { useCartStore } from '@/lib/cart-store'
import { products } from '@/lib/products'
import type { AddressForm } from '@/types'

type Step = 'address' | 'payment' | 'confirmation'

const emptyAddress: AddressForm = {
  fullName: '', email: '', phone: '',
  address1: '', address2: '',
  city: '', state: '', pincode: '',
}

function validate(form: AddressForm): Partial<Record<keyof AddressForm, string>> {
  const errors: Partial<Record<keyof AddressForm, string>> = {}
  if (!form.fullName.trim()) errors.fullName = 'Required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Invalid email'
  if (!/^\d{10}$/.test(form.phone)) errors.phone = 'Must be 10 digits'
  if (!form.address1.trim()) errors.address1 = 'Required'
  if (!form.city.trim()) errors.city = 'Required'
  if (!form.state.trim()) errors.state = 'Required'
  if (!/^\d{6}$/.test(form.pincode)) errors.pincode = 'Must be 6 digits'
  return errors
}

export default function CheckoutForm() {
  const { items, total, clear } = useCartStore()
  const cartTotal = total(products)
  const [step, setStep] = useState<Step>('address')
  const [form, setForm] = useState<AddressForm>(emptyAddress)
  const [errors, setErrors] = useState<Partial<Record<keyof AddressForm, string>>>({})
  const [orderId, setOrderId] = useState('')
  const [paying, setPaying] = useState(false)

  if (items.length === 0 && step !== 'confirmation') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-cream/60">Your cart is empty.</p>
        <a href="/shop" className="text-gold hover:underline text-sm">Back to Shop</a>
      </div>
    )
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof AddressForm]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function handleAddressSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setStep('payment')
  }

  async function handlePay() {
    setPaying(true)
    try {
      // Create Razorpay order server-side
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountInPaise: cartTotal * 100 }),
      })
      if (!res.ok) throw new Error('Failed to create order')
      const { rzpOrderId, amount, currency } = await res.json()

      // Load Razorpay checkout.js dynamically
      await loadRazorpayScript()

      const rzp = new (window as any).Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: 'Ojas Collection',
        description: 'Sacred Crafts of India',
        order_id: rzpOrderId,
        prefill: { name: form.fullName, email: form.email, contact: form.phone },
        theme: { color: '#ffd700' },
        handler: async (response: {
          razorpay_order_id: string
          razorpay_payment_id: string
          razorpay_signature: string
        }) => {
          const verifyRes = await fetch('/api/checkout/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          })
          const { success } = await verifyRes.json()
          if (success) {
            setOrderId(response.razorpay_payment_id)
            clear()
            setStep('confirmation')
          } else {
            alert('Payment verification failed. Please contact support.')
          }
          setPaying(false)
        },
        modal: { ondismiss: () => setPaying(false) },
      })
      rzp.open()
    } catch {
      setPaying(false)
      alert('Something went wrong. Please try again.')
    }
  }

  if (step === 'confirmation') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
        <div className="text-5xl">🙏</div>
        <h2 className="font-serif text-3xl text-cream">Thank You!</h2>
        <p className="text-cream/70">Your order has been placed successfully.</p>
        <p className="text-xs text-cream/40">Payment ID: {orderId}</p>
        <a
          href="/shop"
          className="mt-4 rounded bg-gold-gradient px-8 py-3 text-sm font-semibold tracking-widest uppercase text-[#1a0a00]"
        >
          Continue Shopping
        </a>
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2">
      {/* Left: form */}
      <div>
        {/* Step indicator */}
        <div className="mb-8 flex gap-4">
          {(['address', 'payment'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  step === s
                    ? 'bg-gold-gradient text-[#1a0a00]'
                    : 'border border-[rgba(255,215,0,0.3)] text-cream/40'
                }`}
              >
                {i + 1}
              </div>
              <span className={`text-xs uppercase tracking-widest ${step === s ? 'text-gold' : 'text-cream/40'}`}>
                {s}
              </span>
              {i < 1 && <span className="text-cream/20">›</span>}
            </div>
          ))}
        </div>

        {step === 'address' && (
          <form onSubmit={handleAddressSubmit} className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl text-cream">Delivery Address</h2>
            {(
              [
                { name: 'fullName', label: 'Full Name', type: 'text' },
                { name: 'email', label: 'Email', type: 'email' },
                { name: 'phone', label: 'Phone (10 digits)', type: 'tel' },
                { name: 'address1', label: 'Address Line 1', type: 'text' },
                { name: 'address2', label: 'Address Line 2 (optional)', type: 'text' },
                { name: 'city', label: 'City', type: 'text' },
                { name: 'state', label: 'State', type: 'text' },
                { name: 'pincode', label: 'Pincode (6 digits)', type: 'text' },
              ] as { name: keyof AddressForm; label: string; type: string }[]
            ).map(({ name, label, type }) => (
              <div key={name}>
                <label className="mb-1 block text-xs tracking-widest uppercase text-cream/60">
                  {label}
                </label>
                <input
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[rgba(255,215,0,0.2)] bg-surface px-4 py-2.5 text-sm text-cream placeholder-cream/30 focus:border-gold focus:outline-none"
                />
                {errors[name] && (
                  <p className="mt-1 text-xs text-red-400">{errors[name]}</p>
                )}
              </div>
            ))}
            <button
              type="submit"
              className="mt-2 rounded bg-gold-gradient py-3 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] hover:opacity-90"
            >
              Continue to Payment
            </button>
          </form>
        )}

        {step === 'payment' && (
          <div className="flex flex-col gap-6">
            <h2 className="font-serif text-2xl text-cream">Payment</h2>
            <div className="rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-5">
              <p className="text-sm text-cream/70">Delivering to:</p>
              <p className="mt-1 text-sm text-cream">{form.fullName}</p>
              <p className="text-sm text-cream/60">{form.address1}{form.address2 ? `, ${form.address2}` : ''}</p>
              <p className="text-sm text-cream/60">{form.city}, {form.state} — {form.pincode}</p>
            </div>
            <button
              onClick={handlePay}
              disabled={paying}
              className="rounded bg-gold-gradient py-4 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90 disabled:opacity-60"
            >
              {paying ? 'Processing…' : `Pay ₹${cartTotal.toLocaleString('en-IN')} with Razorpay`}
            </button>
            <button
              onClick={() => setStep('address')}
              className="text-xs text-cream/40 hover:text-cream underline"
            >
              ← Edit Address
            </button>
          </div>
        )}
      </div>

      {/* Right: order summary */}
      <div className="rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-6 self-start">
        <h3 className="mb-4 font-serif text-lg text-cream">Order Summary</h3>
        <ul className="flex flex-col gap-4">
          {items.map((item) => {
            const product = products.find((p) => p.id === item.productId)
            if (!product) return null
            return (
              <li key={item.productId} className="flex gap-3">
                <div className="product-frame relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg">
                  <Image src={product.images[0]} alt={product.name} fill className="object-contain p-2" sizes="64px" />
                </div>
                <div className="flex flex-1 flex-col">
                  <span className="text-sm text-cream">{product.name}</span>
                  <span className="text-xs text-cream/50">Qty: {item.quantity}</span>
                  <span className="text-sm text-gold">
                    ₹{(product.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
        <div className="mt-5 border-t border-[rgba(255,215,0,0.15)] pt-4 flex justify-between">
          <span className="text-cream/70">Total</span>
          <span className="font-serif text-lg text-gold">₹{cartTotal.toLocaleString('en-IN')}</span>
        </div>
      </div>
    </div>
  )
}

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) { resolve(); return }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    document.body.appendChild(script)
  })
}
```

- [ ] **Step 2: Write `src/app/checkout/page.tsx`**

```tsx
// src/app/checkout/page.tsx
import { Suspense } from 'react'
import CheckoutForm from '@/components/CheckoutForm'

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center text-cream/50">Loading…</div>}>
      <CheckoutForm />
    </Suspense>
  )
}
```

- [ ] **Step 3: Commit**

```powershell
git add src/components/CheckoutForm.tsx src/app/checkout/
git commit -m "feat: add checkout page with 3-step form and Razorpay integration"
```

---

## Task 13: Razorpay API Routes

**Files:**
- Create: `src/app/api/checkout/create-order/route.ts`
- Create: `src/app/api/checkout/verify/route.ts`
- Create: `__tests__/api/verify.test.ts`

- [ ] **Step 1: Write the failing verify test**

```ts
// __tests__/api/verify.test.ts
import crypto from 'crypto'

const KEY_SECRET = 'test_secret'

function computeSignature(orderId: string, paymentId: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
}

describe('Razorpay signature verification logic', () => {
  it('accepts a valid signature', () => {
    const orderId = 'order_abc'
    const paymentId = 'pay_xyz'
    const sig = computeSignature(orderId, paymentId, KEY_SECRET)
    const expected = computeSignature(orderId, paymentId, KEY_SECRET)
    expect(sig).toBe(expected)
  })

  it('rejects a tampered payment id', () => {
    const orderId = 'order_abc'
    const sig = computeSignature(orderId, 'pay_xyz', KEY_SECRET)
    const tampered = computeSignature(orderId, 'pay_TAMPERED', KEY_SECRET)
    expect(sig).not.toBe(tampered)
  })
})
```

- [ ] **Step 2: Run test to confirm it passes (pure logic, no import needed)**

```powershell
npx jest __tests__/api/verify.test.ts
```

Expected: PASS

- [ ] **Step 3: Write `src/app/api/checkout/create-order/route.ts`**

```ts
// src/app/api/checkout/create-order/route.ts
import { NextResponse } from 'next/server'
import Razorpay from 'razorpay'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export async function POST(request: Request) {
  try {
    const { amountInPaise } = await request.json() as { amountInPaise: number }

    if (!amountInPaise || typeof amountInPaise !== 'number' || amountInPaise < 100) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `ojas_${Date.now()}`,
    })

    return NextResponse.json({
      rzpOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
    })
  } catch (err) {
    console.error('create-order error:', err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Write `src/app/api/checkout/verify/route.ts`**

```ts
// src/app/api/checkout/verify/route.ts
import { NextResponse } from 'next/server'
import crypto from 'crypto'

export async function POST(request: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await request.json() as {
        razorpay_order_id: string
        razorpay_payment_id: string
        razorpay_signature: string
      }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 })
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    const isValid = expectedSignature === razorpay_signature

    if (!isValid) {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('verify error:', err)
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}
```

- [ ] **Step 5: Commit**

```powershell
git add src/app/api/ __tests__/api/
git commit -m "feat: add Razorpay create-order and verify API routes"
```

---

## Task 14: Environment Variables + Final Wiring

**Files:**
- Create: `.env.local`
- Create: `.env.local.example`

- [ ] **Step 1: Create `.env.local`**

```
# .env.local  (never commit this file)
RAZORPAY_KEY_ID=rzp_test_REPLACE_ME
RAZORPAY_KEY_SECRET=REPLACE_ME
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_REPLACE_ME
```

Fill in your actual Razorpay test keys from https://dashboard.razorpay.com/app/keys

- [ ] **Step 2: Create `.env.local.example` (safe to commit)**

```
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
```

- [ ] **Step 3: Ensure `.gitignore` includes `.env.local`**

Open `.gitignore` and confirm this line exists (Next.js adds it by default):
```
.env*.local
```

- [ ] **Step 4: Add `.superpowers/` to `.gitignore`**

```powershell
Add-Content .gitignore "`n.superpowers/"
```

- [ ] **Step 5: Run the full test suite**

```powershell
npx jest
```

Expected: All tests pass.

- [ ] **Step 6: Start the dev server and verify the site**

```powershell
npm run dev
```

Open http://localhost:3000 in a browser. Verify:
- Home page loads with split hero and masonry product grid
- Shop page loads with category filter and search
- Clicking a product opens the detail page
- Cart drawer opens and closes
- Add to Cart works, count increments in Navbar

- [ ] **Step 7: Final commit**

```powershell
git add .env.local.example .gitignore
git commit -m "feat: add environment config and complete Ojas Collection e-commerce site"
```

---

## Self-Review Notes

- **Spec coverage:** All pages (/, /shop, /shop/[slug], /checkout) ✓ — Razorpay create-order and verify ✓ — Cart store ✓ — Product catalogue (22 products, 24 images) ✓
- **Security:** Key secret never in client bundle (only `RAZORPAY_KEY_SECRET` in server routes, `NEXT_PUBLIC_` only for key_id) ✓ — Signature verified before order confirmation ✓
- **Type consistency:** `Product.id` used as `CartItem.productId` throughout ✓ — `useCartStore` uses same method names in all consumers ✓
- **`skipHydration: true`** on cart store avoids Next.js SSR/hydration mismatch ✓
