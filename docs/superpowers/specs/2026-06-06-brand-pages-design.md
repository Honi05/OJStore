---
name: brand-pages-design
description: Design spec for About Us, Contact Us, and Policies pages plus shared Footer component, WhatsApp floating button, and Navbar updates for Ojas Collection
metadata:
  type: project
---

# Brand Pages Design — Ojas Collection

**Date:** 2026-06-06
**Scope:** Three new public pages (About, Contact, Policies), shared Footer component, floating WhatsApp button, Navbar updates.

---

## Goal

Increase customer trust, brand credibility, and professionalism while preserving the emotional story behind Ojas Collection. All new UI must match the existing dark-gold aesthetic exactly.

---

## Design System (existing, to be followed)

- **Background:** `linear-gradient(135deg, #2d1b00 0%, #1a0a2e 100%)` fixed
- **Primary text:** `#fff8e7` (cream)
- **Muted text:** `rgba(255,248,231,0.65)` / `rgba(255,248,231,0.45)`
- **Gold accent:** `#ffd700` → `#ff8c00` gradient (`.text-gold-gradient`, `.bg-gold-gradient`)
- **Card surface:** `.bg-surface` = `rgba(255,255,255,0.06)`
- **Card border:** `border-[rgba(255,215,0,0.15)]`
- **Fonts:** Cormorant Garamond (serif) for headings, Inter (sans) for body
- **Section spacing:** `py-16`, `max-w-7xl mx-auto px-4 sm:px-6`

---

## Files Changed

### New files
| Path | Purpose |
|------|---------|
| `src/components/Footer.tsx` | Shared footer rendered in layout |
| `src/components/WhatsAppButton.tsx` | Fixed floating WhatsApp button |
| `src/app/about/page.tsx` | About Us page |
| `src/app/contact/page.tsx` | Contact Us page |
| `src/app/policies/page.tsx` | Policies & Terms page |

### Modified files
| Path | Change |
|------|--------|
| `src/app/layout.tsx` | Add `<Footer />` and `<WhatsAppButton />` |
| `src/app/page.tsx` | Remove inline footer (now in layout) |
| `src/components/Navbar.tsx` | Add About and Contact nav links |

---

## Component: Navbar

Add two links between Shop and the cart button:
- `About` → `/about`
- `Contact` → `/contact`

Same style as existing links: `text-xs sm:text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-[#ffd700]`.

**Policies is NOT in the navbar** — footer only.

---

## Component: Footer

Replaces the inline footer in `page.tsx`. Rendered in `layout.tsx` so all pages share it.

**Layout:** Three columns on `sm+`, stacked on mobile. Same border-top as current footer.

- **Left column:** Brand name (serif gold gradient) + tagline "Sacred Crafts of India" + copyright line
- **Centre column:** "Quick Links" heading + Home, Shop, About, Contact links
- **Right column:** "Information" heading + Policies link + email (`ojascollection123@gmail.com`) + two phone numbers (+91 95870 25268, +91 93523 02829)

---

## Component: WhatsAppButton

- Fixed position: `bottom-6 right-6`, `z-50`
- 56×56px circle, background `#25D366` (WhatsApp green)
- WhatsApp SVG logo in white, centered
- `hover:scale-110` transition, `shadow-lg`
- Links to `https://wa.me/919352302829`, `target="_blank" rel="noopener noreferrer"`
- **Hidden on `/checkout`** — uses `usePathname()` to suppress render; this makes it a `'use client'` component

---

## Page: About Us (`/about`)

### Section 1 — Hero
- Gold overline: "Ojas Collection"
- Large serif h1: "Our Story"
- Brand story paragraph (full text as provided by owner — see content below)
- Horizontal gold ornamental rule

**Brand story content:**
> Ojas Collection, a unit of ARM Agritrade LLP, was created in loving memory of our daughter, Ojasvi. Although she is no longer with us, her name, spirit, and memories continue to inspire us every day. To keep her memory alive, we created Ojas Collection.
>
> Our products are crafted using brass, copper, and other quality materials, combining traditional craftsmanship with modern techniques. Every piece reflects creativity, care, and attention to detail.
>
> More than a business, Ojas Collection is a tribute to love, remembrance, and the joy of creating beautiful things for homes and families.

### Section 2 — Our Mission
Single full-width `bg-surface` card with a short mission statement: to bring handcrafted, meaningful pieces into Indian homes while honouring the memory of Ojasvi through every creation.

### Section 3 — Quality & Craftsmanship
Three cards in a row (stacked mobile):
1. **Materials** — Brass, copper, and quality alloys sourced responsibly
2. **Traditional Techniques** — Rooted in Indian artisan craftsmanship
3. **Modern Design** — Contemporary aesthetics blended with heritage

Each card: gold icon symbol (✦), bold serif title, short body text.

### Section 4 — Handmade Heritage
Full-width centred text block with a gold rule above and below. Short paragraph on the value of handmade objects and the artisans behind each piece.

### Section 5 — Why Choose Ojas Collection
Four-item grid (2×2 on mobile, 4-col on desktop):
1. Handcrafted Quality
2. Meaningful Story
3. Premium Materials
4. Trusted by Families

Each item: gold checkmark, bold label, one-line description.

---

## Page: Contact Us (`/contact`)

### Section 1 — Hero
- Gold overline: "We'd Love to Hear from You"
- Serif h1: "Contact Us"
- Subtext: "We typically respond within 24–48 hours."

### Section 2 — Contact Cards
Three `bg-surface` cards side-by-side (stacked mobile):
- **Phone 1:** +91 95870 25268 (tel: link)
- **Phone 2:** +91 93523 02829 (tel: link)
- **Email:** ojascollection123@gmail.com (mailto: link)

Each card: gold icon, label, clickable value.

### Section 3 — WhatsApp CTA
Centred section:
- Subtext: "Quickest way to reach us"
- Large green "Chat on WhatsApp" button → `https://wa.me/919352302829`

### Section 4 — Wholesale & Bulk Orders
`bg-surface` card: heading "Wholesale & Bulk Orders", short paragraph explaining customers can reach out via WhatsApp or email with their requirements, quantity, and product details. Response within 48 hours.

---

## Page: Policies & Terms (`/policies`)

Simple single-column scrollable page. No side nav. Each section separated by a `border-[rgba(255,215,0,0.1)]` top rule.

Sections (in order):
1. **Shipping Policy** — 2–3 business day delivery, India-wide, dispatch within 1 business day of order confirmation.
2. **Return & Refund Policy** — Returns accepted within 7 days for damaged/defective items. Customer contacts via WhatsApp or email with photo evidence. Refund processed within 5–7 business days.
3. **Wholesale / Bulk Order Policy** — Available for retailers and gifting. Contact via WhatsApp/email. Custom pricing for orders above minimum quantity. Lead time 7–14 days depending on order size.
4. **Privacy Policy** — We collect name, address, phone, and email for order fulfillment only. No data sold to third parties. Payment processed securely via Razorpay.
5. **Terms & Conditions** — Products subject to availability. Prices may change without notice. Disputes subject to Indian law and jurisdiction of competent Indian courts. By purchasing you agree to these terms.

Footer anchor links point to `#shipping`, `#returns`, `#wholesale`, `#privacy`, `#terms` IDs on this page.

---

## Footer Anchor Links (Policies)

The footer "Information" column links directly to each policy section:
- Policies & Terms → `/policies` (top of page)

Optionally, individual anchor links per section can be added later if needed — not in scope for this implementation.
