'use client'
import { useState, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import ProductCard from '@/components/ProductCard'
import type { Category, Product } from '@/types'

const ALL = 'All' as const
type Filter = typeof ALL | Category

const CATEGORIES: Filter[] = ['All', 'Jewellery', 'Home Décor', 'Bookmarks & Keychains']

interface Props {
  initialProducts: Product[]
}

export default function ShopContent({ initialProducts }: Props) {
  const searchParams = useSearchParams()
  const initialCategory = (searchParams.get('category') as Category | null) ?? ALL
  const [active, setActive] = useState<Filter>(
    CATEGORIES.includes(initialCategory) ? initialCategory : ALL
  )
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    let list = active === ALL ? initialProducts : initialProducts.filter((p) => p.category === active)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      )
    }
    return list
  }, [active, query, initialProducts])

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="mb-10 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">Explore</p>
        <h1 className="mt-2 font-serif text-4xl font-light text-[#fff8e7]">Our Collection</h1>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`rounded-full px-4 py-1.5 text-xs tracking-widest uppercase transition ${
                active === cat
                  ? 'bg-gold-gradient text-[#1a0a00] font-semibold'
                  : 'border border-[rgba(255,215,0,0.3)] text-[rgba(255,215,0,0.7)] hover:border-[rgba(255,215,0,0.6)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <input
          type="search"
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-full border border-[rgba(255,215,0,0.25)] bg-[rgba(255,255,255,0.05)] px-4 py-2 text-sm text-[#fff8e7] placeholder-[rgba(255,255,255,0.3)] outline-none focus:border-[rgba(255,215,0,0.55)] sm:w-52"
        />
      </div>

      {/* Results count */}
      <p className="mb-6 text-xs text-[rgba(255,255,255,0.4)]">
        {filtered.length} product{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-sm text-[rgba(255,255,255,0.5)]">No products found.</p>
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
