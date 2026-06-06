# Brand Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add About Us, Contact Us, and Policies pages; extract shared Footer; add floating WhatsApp button; update Navbar with About/Contact links.

**Architecture:** All new pages are server components under `src/app/`. Two new client components (`WhatsAppButton` uses `usePathname`; rest are static). Footer extracted from `page.tsx` into `src/components/Footer.tsx` and mounted in `layout.tsx` alongside `WhatsAppButton`.

**Tech Stack:** Next.js 15 App Router, React, Tailwind CSS v4, Lucide React icons, Jest + Testing Library

---

## File Map

| Action | Path | Responsibility |
|--------|------|---------------|
| Create | `src/components/Footer.tsx` | Shared 3-col footer with brand, quick links, info |
| Create | `src/components/WhatsAppButton.tsx` | Fixed floating WhatsApp CTA, hidden on /checkout |
| Create | `src/app/about/page.tsx` | About Us page (5 sections) |
| Create | `src/app/contact/page.tsx` | Contact Us page (4 sections) |
| Create | `src/app/policies/page.tsx` | Policies & Terms page (5 scrollable sections) |
| Modify | `src/app/layout.tsx` | Mount Footer + WhatsAppButton |
| Modify | `src/app/page.tsx` | Remove inline footer |
| Modify | `src/components/Navbar.tsx` | Add About + Contact nav links |

---

## Task 1: Footer component

**Files:**
- Create: `src/components/Footer.tsx`
- Create: `src/__tests__/Footer.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// src/__tests__/Footer.test.tsx
import { render, screen } from '@testing-library/react'
import Footer from '@/components/Footer'

describe('Footer', () => {
  it('renders brand name', () => {
    render(<Footer />)
    expect(screen.getByText('Ojas Collection')).toBeInTheDocument()
  })
  it('renders quick links', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about')
    expect(screen.getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/contact')
  })
  it('renders policies link', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: /policies/i })).toHaveAttribute('href', '/policies')
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx jest Footer.test --no-coverage
```
Expected: `Cannot find module '@/components/Footer'`

- [ ] **Step 3: Implement Footer**

```tsx
// src/components/Footer.tsx
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-[rgba(255,215,0,0.1)] py-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-3 sm:px-6">
        {/* Brand */}
        <div className="flex flex-col gap-2">
          <p className="font-serif text-xl text-gold-gradient">Ojas Collection</p>
          <p className="text-sm text-[rgba(255,248,231,0.45)]">Sacred Crafts of India</p>
          <p className="mt-2 text-xs text-[rgba(255,248,231,0.3)]">
            © {new Date().getFullYear()} Ojas Collection. All rights reserved.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-3">
          <p className="text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">Quick Links</p>
          {[
            { label: 'Home', href: '/' },
            { label: 'Shop', href: '/shop' },
            { label: 'About Us', href: '/about' },
            { label: 'Contact Us', href: '/contact' },
          ].map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]"
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Information */}
        <div className="flex flex-col gap-3">
          <p className="text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">Information</p>
          <Link href="/policies" className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]">
            Policies &amp; Terms
          </Link>
          <a
            href="mailto:ojascollection123@gmail.com"
            className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700] break-all"
          >
            ojascollection123@gmail.com
          </a>
          <a href="tel:+919587025268" className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]">
            +91 95870 25268
          </a>
          <a href="tel:+919352302829" className="text-sm text-[rgba(255,248,231,0.6)] transition hover:text-[#ffd700]">
            +91 93523 02829
          </a>
        </div>
      </div>
    </footer>
  )
}
```

- [ ] **Step 4: Run test — expect PASS**

```bash
npx jest Footer.test --no-coverage
```
Expected: 3 tests pass

- [ ] **Step 5: Commit**

```bash
git add src/components/Footer.tsx src/__tests__/Footer.test.tsx
git commit -m "feat: add shared Footer component with brand, quick links, and info columns"
```

---

## Task 2: WhatsApp floating button

**Files:**
- Create: `src/components/WhatsAppButton.tsx`
- Create: `src/__tests__/WhatsAppButton.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// src/__tests__/WhatsAppButton.test.tsx
import { render, screen } from '@testing-library/react'
import WhatsAppButton from '@/components/WhatsAppButton'

jest.mock('next/navigation', () => ({ usePathname: () => '/' }))

describe('WhatsAppButton', () => {
  it('renders WhatsApp link', () => {
    render(<WhatsAppButton />)
    const link = screen.getByRole('link', { name: /whatsapp/i })
    expect(link).toHaveAttribute('href', 'https://wa.me/919352302829')
  })
  it('is hidden on /checkout', () => {
    jest.resetModules()
    jest.doMock('next/navigation', () => ({ usePathname: () => '/checkout' }))
    const { container } = render(<WhatsAppButton />)
    expect(container.firstChild).toBeNull()
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx jest WhatsAppButton.test --no-coverage
```
Expected: `Cannot find module '@/components/WhatsAppButton'`

- [ ] **Step 3: Implement WhatsAppButton**

```tsx
// src/components/WhatsAppButton.tsx
'use client'
import { usePathname } from 'next/navigation'

export default function WhatsAppButton() {
  const pathname = usePathname()
  if (pathname === '/checkout') return null

  return (
    <a
      href="https://wa.me/919352302829"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition hover:scale-110"
      style={{ backgroundColor: '#25D366' }}
    >
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    </a>
  )
}
```

- [ ] **Step 4: Run test — expect PASS**

```bash
npx jest WhatsAppButton.test --no-coverage
```
Expected: 2 tests pass

- [ ] **Step 5: Commit**

```bash
git add src/components/WhatsAppButton.tsx src/__tests__/WhatsAppButton.test.tsx
git commit -m "feat: add floating WhatsApp button, hidden on /checkout"
```

---

## Task 3: Update layout.tsx and page.tsx

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Update layout.tsx to mount Footer and WhatsAppButton**

Replace the `layout.tsx` body content:

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import CartDrawer from '@/components/CartDrawer'
import Footer from '@/components/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import { fetchActiveProducts } from '@/lib/db-products'
import { ProductsProvider } from '@/contexts/products-context'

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
  description: 'Premium devotional jewellery, home décor, and ornamental art inspired by Indian spiritual traditions.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await fetchActiveProducts()
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body>
        <ProductsProvider products={products}>
          <Navbar />
          <CartDrawer />
          <main className="pt-16">{children}</main>
          <Footer />
          <WhatsAppButton />
        </ProductsProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Remove inline footer from page.tsx**

In `src/app/page.tsx`, delete the entire `{/* ── Footer ──... */}` section (the last `<footer>` element before the closing `</>`).

- [ ] **Step 3: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx
git commit -m "feat: mount shared Footer and WhatsAppButton in root layout"
```

---

## Task 4: Update Navbar

**Files:**
- Modify: `src/components/Navbar.tsx`

- [ ] **Step 1: Add About and Contact links**

In `src/components/Navbar.tsx`, replace the `<nav>` block:

```tsx
<nav className="flex gap-4 sm:gap-8">
  <Link href="/" className="text-xs sm:text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-[#ffd700]">
    Home
  </Link>
  <Link href="/shop" className="text-xs sm:text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-[#ffd700]">
    Shop
  </Link>
  <Link href="/about" className="text-xs sm:text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-[#ffd700]">
    About
  </Link>
  <Link href="/contact" className="text-xs sm:text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-[#ffd700]">
    Contact
  </Link>
</nav>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Navbar.tsx
git commit -m "feat: add About and Contact links to navbar"
```

---

## Task 5: About Us page

**Files:**
- Create: `src/app/about/page.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/app/about/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us — Ojas Collection',
  description: 'Learn the story behind Ojas Collection, created in loving memory of Ojasvi.',
}

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">Ojas Collection</p>
        <h1 className="font-serif text-5xl font-light text-[#fff8e7] sm:text-6xl">Our Story</h1>
        <div className="mx-auto mt-8 h-px w-16 bg-gold-gradient" />
        <div className="mt-8 space-y-5 text-sm leading-relaxed text-[rgba(255,248,231,0.72)]">
          <p>
            Ojas Collection, a unit of ARM Agritrade LLP, was created in loving memory of our daughter, Ojasvi.
            Although she is no longer with us, her name, spirit, and memories continue to inspire us every day.
            To keep her memory alive, we created Ojas Collection.
          </p>
          <p>
            Our products are crafted using brass, copper, and other quality materials, combining traditional
            craftsmanship with modern techniques. Every piece reflects creativity, care, and attention to detail.
          </p>
          <p>
            More than a business, Ojas Collection is a tribute to love, remembrance, and the joy of creating
            beautiful things for homes and families.
          </p>
        </div>
      </section>

      {/* Our Mission */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">Our Mission</p>
          <div className="mx-auto max-w-2xl rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-8 text-center">
            <p className="font-serif text-2xl font-light leading-relaxed text-[#fff8e7]">
              To bring handcrafted, meaningful pieces into Indian homes — honouring the memory of Ojasvi
              through every creation we make.
            </p>
          </div>
        </div>
      </section>

      {/* Quality & Craftsmanship */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
            Quality &amp; Craftsmanship
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                title: 'Materials',
                body: 'Brass, copper, and quality alloys — selected for durability, beauty, and their resonance with Indian tradition.',
              },
              {
                title: 'Traditional Techniques',
                body: 'Rooted in centuries of Indian artisan craftsmanship, each piece is shaped by skilled hands and time-honoured methods.',
              },
              {
                title: 'Modern Design',
                body: 'Contemporary aesthetics blended with heritage — pieces that feel timeless in any modern Indian home.',
              },
            ].map(({ title, body }) => (
              <div
                key={title}
                className="flex flex-col gap-3 rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-6"
              >
                <span className="text-lg text-[#ffd700]">✦</span>
                <h3 className="font-serif text-xl text-[#fff8e7]">{title}</h3>
                <p className="text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Handmade Heritage */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="mx-auto mb-6 h-px w-16 bg-gold-gradient" />
          <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">Handmade Heritage</p>
          <p className="text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">
            Every object made by hand carries a piece of the maker within it. At Ojas Collection, we celebrate
            that connection — the hours of patience, the skill passed down through generations, and the intention
            behind each stroke and mould. When you bring one of our pieces home, you bring with it a story.
          </p>
          <div className="mx-auto mt-6 h-px w-16 bg-gold-gradient" />
        </div>
      </section>

      {/* Why Choose Ojas */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
            Why Choose Ojas Collection
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Handcrafted Quality', desc: 'Every piece made with care and precision' },
              { label: 'Meaningful Story', desc: 'A brand born from love and remembrance' },
              { label: 'Premium Materials', desc: 'Brass, copper, and quality alloys' },
              { label: 'Trusted by Families', desc: 'Gifted across India for every occasion' },
            ].map(({ label, desc }) => (
              <div
                key={label}
                className="flex flex-col gap-2 rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-5"
              >
                <span className="text-[#ffd700]">✓</span>
                <h4 className="font-serif text-lg text-[#fff8e7]">{label}</h4>
                <p className="text-xs leading-relaxed text-[rgba(255,248,231,0.55)]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/about/page.tsx
git commit -m "feat: add About Us page with brand story, mission, craftsmanship, and heritage sections"
```

---

## Task 6: Contact Us page

**Files:**
- Create: `src/app/contact/page.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/app/contact/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us — Ojas Collection',
  description: 'Get in touch with Ojas Collection via phone, email, or WhatsApp.',
}

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">
          We&apos;d Love to Hear from You
        </p>
        <h1 className="font-serif text-5xl font-light text-[#fff8e7] sm:text-6xl">Contact Us</h1>
        <div className="mx-auto mt-8 h-px w-16 bg-gold-gradient" />
        <p className="mt-6 text-sm text-[rgba(255,248,231,0.65)]">
          We typically respond within 24–48 hours.
        </p>
      </section>

      {/* Contact Cards */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: '📞', label: 'Phone', value: '+91 95870 25268', href: 'tel:+919587025268' },
              { icon: '📞', label: 'Phone', value: '+91 93523 02829', href: 'tel:+919352302829' },
              {
                icon: '✉',
                label: 'Email',
                value: 'ojascollection123@gmail.com',
                href: 'mailto:ojascollection123@gmail.com',
              },
            ].map(({ icon, label, value, href }) => (
              <a
                key={href}
                href={href}
                className="flex flex-col items-center gap-3 rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-6 text-center transition hover:border-[rgba(255,215,0,0.4)]"
              >
                <span className="text-2xl">{icon}</span>
                <span className="text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">{label}</span>
                <span className="text-sm text-[#fff8e7] break-all">{value}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* WhatsApp CTA */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16 text-center">
        <p className="mb-3 text-xs tracking-[0.2em] uppercase text-[rgba(255,215,0,0.6)]">
          Quickest way to reach us
        </p>
        <a
          href="https://wa.me/919352302829"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 rounded-full px-8 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-90"
          style={{ backgroundColor: '#25D366' }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Chat on WhatsApp
        </a>
      </section>

      {/* Wholesale & Bulk */}
      <section className="border-t border-[rgba(255,215,0,0.1)] py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-xl border border-[rgba(255,215,0,0.15)] bg-surface p-8">
            <h2 className="font-serif text-2xl text-[#fff8e7]">Wholesale &amp; Bulk Orders</h2>
            <div className="mt-4 h-px bg-[rgba(255,215,0,0.1)]" />
            <p className="mt-4 text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">
              We welcome wholesale and bulk order enquiries from retailers, event planners, and corporate gifting
              partners. Reach out via WhatsApp or email with your product requirements, quantities, and delivery
              location — we&apos;ll get back to you with pricing and lead times within 48 hours.
            </p>
            <a
              href="https://wa.me/919352302829"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded border border-[rgba(255,215,0,0.4)] px-6 py-2 text-sm tracking-widest uppercase text-[#ffd700] transition hover:bg-[rgba(255,215,0,0.08)]"
            >
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/contact/page.tsx
git commit -m "feat: add Contact Us page with cards, WhatsApp CTA, and wholesale section"
```

---

## Task 7: Policies & Terms page

**Files:**
- Create: `src/app/policies/page.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/app/policies/page.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Policies & Terms — Ojas Collection',
  description: 'Shipping, returns, wholesale, privacy policy, and terms & conditions for Ojas Collection.',
}

const sections = [
  {
    id: 'shipping',
    title: 'Shipping Policy',
    content: `We deliver across India. Orders are dispatched within 1 business day of payment confirmation and typically arrive within 2–3 business days depending on your location. You will receive an order confirmation after purchase. For any shipping queries, please contact us via WhatsApp or email.`,
  },
  {
    id: 'returns',
    title: 'Return & Refund Policy',
    content: `We accept returns within 7 days of delivery for items that are damaged or defective. To initiate a return, please contact us on WhatsApp (+91 93523 02829) or email (ojascollection123@gmail.com) with your order details and a photograph of the item. Once verified, refunds are processed within 5–7 business days to the original payment method. Items must be unused and in original packaging.`,
  },
  {
    id: 'wholesale',
    title: 'Wholesale / Bulk Order Policy',
    content: `We offer special pricing for wholesale and bulk orders for retailers, corporate gifting, and event requirements. Please reach out via WhatsApp or email with your product requirements, quantities, and delivery details. Minimum order quantities and custom lead times apply — typically 7–14 business days depending on order size. Pricing is discussed on a case-by-case basis.`,
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    content: `We collect your name, delivery address, phone number, and email address solely for the purpose of processing and delivering your order. This information is not shared with third parties for marketing purposes. Payments are processed securely via Razorpay and we do not store card or banking details. By placing an order you consent to this use of your information.`,
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    content: `All products are subject to availability. Prices are listed in Indian Rupees and may change without prior notice. Images are for illustrative purposes — slight variations in colour and finish may occur due to handcrafted nature of our products. By purchasing from Ojas Collection you agree to these terms. Any disputes are subject to Indian law and the jurisdiction of competent Indian courts. Ojas Collection is a unit of ARM Agritrade LLP.`,
  },
]

export default function PoliciesPage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="mb-4 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">Legal &amp; Policies</p>
        <h1 className="font-serif text-5xl font-light text-[#fff8e7] sm:text-6xl">Policies &amp; Terms</h1>
        <div className="mx-auto mt-8 h-px w-16 bg-gold-gradient" />
      </section>

      {/* Sections */}
      <div className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        {sections.map(({ id, title, content }) => (
          <section
            key={id}
            id={id}
            className="border-t border-[rgba(255,215,0,0.1)] py-10"
          >
            <h2 className="font-serif text-2xl text-[#fff8e7]">{title}</h2>
            <p className="mt-4 text-sm leading-relaxed text-[rgba(255,248,231,0.7)]">{content}</p>
          </section>
        ))}
      </div>
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/policies/page.tsx
git commit -m "feat: add Policies & Terms page with shipping, returns, wholesale, privacy, and T&C"
```

---

## Self-Review Checklist

- [x] Footer has brand, quick links (Home, Shop, About, Contact), info column (Policies, email, phones)
- [x] WhatsApp button hidden on /checkout via usePathname
- [x] Navbar gets About + Contact only (Policies is footer-only)
- [x] About page: Hero story, Mission, Quality (3 cards), Handmade Heritage, Why Choose (4 grid)
- [x] Contact page: Hero, 3 contact cards, WhatsApp CTA, Wholesale card
- [x] Policies page: 5 sections with IDs matching footer anchor expectations
- [x] All pages use same design tokens (bg-surface, border gold-dim, serif headings, cream text)
- [x] No placeholders or TBD items
- [x] layout.tsx mounts Footer + WhatsAppButton; page.tsx loses inline footer
