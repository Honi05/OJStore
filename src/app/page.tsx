import Image from 'next/image'
import Link from 'next/link'
import ProductCard from '@/components/ProductCard'
import { fetchActiveProducts } from '@/lib/db-products'
import type { Category } from '@/types'

const categories: { label: Category; description: string }[] = [
  { label: 'Jewellery', description: 'Cuffs, rings & necklace sets' },
  { label: 'Home Décor', description: 'Lamps, frames & peepal sculptures' },
  { label: 'Bookmarks & Keychains', description: 'Decorative tassels & accessories' },
]

export default async function HomePage() {
  const products = await fetchActiveProducts()
  const heroProduct = products.find((p) => p.id === 'radha-krishna-lamp') ?? products[0]
  return (
    <>
      {/* ── Split Hero ─────────────────────────────────────────────── */}
      <section className="mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <p className="text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.7)]">
            Sacred Crafts of India
          </p>
          <h1 className="font-serif text-5xl font-light leading-tight text-[#fff8e7] sm:text-6xl lg:text-7xl">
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
              className="inline-block rounded border border-[rgba(255,215,0,0.4)] px-8 py-3 text-sm tracking-widest uppercase text-[#ffd700] transition hover:bg-[rgba(255,215,0,0.08)]"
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

      {/* ── Trust Strip ────────────────────────────────────────────── */}
      <section className="border-y border-[rgba(255,215,0,0.1)] bg-[rgba(255,215,0,0.03)] py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-6 px-4 sm:gap-12 sm:px-6">
          <span className="flex items-center gap-2 text-xs text-[rgba(255,248,231,0.6)]">
            <span className="text-[#ffd700]">✦</span> Delivery in 2–3 business days
          </span>
          <span className="flex items-center gap-2 text-xs text-[rgba(255,248,231,0.6)]">
            <span className="text-[#ffd700]">✦</span> UPI · Cards · Net Banking
          </span>
          <span className="flex items-center gap-2 text-xs text-[rgba(255,248,231,0.6)]">
            <span className="text-[#ffd700]">✦</span> Handcrafted in India
          </span>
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
              <h2 className="font-serif text-xl text-[#fff8e7]">{label}</h2>
              <p className="text-sm text-[rgba(255,248,231,0.55)]">{description}</p>
              <span className="mt-2 text-xs tracking-widest uppercase text-[#ffd700]">View →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Product Grid ───────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="mb-8 text-center text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
          All Products
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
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
          © 2026 Ojas Collection. All rights reserved.
        </p>
      </footer>
    </>
  )
}
