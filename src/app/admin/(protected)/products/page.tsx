'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useTransition, useState, useEffect } from 'react'
import { Plus, Pencil, Eye, EyeOff } from 'lucide-react'
import { setProductVisibilityAction } from '@/actions/products'
import type { DbProduct } from '@/types'

async function loadProducts(): Promise<DbProduct[]> {
  const res = await fetch('/api/admin/products', { cache: 'no-store' })
  if (!res.ok) return []
  return res.json()
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<DbProduct[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    loadProducts().then(setProducts)
  }, [])

  const filtered = products.filter((p) => {
    const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase())
    const matchesFilter =
      filter === 'all' ? true :
      filter === 'active' ? p.is_active :
      !p.is_active
    return matchesQuery && matchesFilter
  })

  function handleEye(p: DbProduct) {
    if (p.is_visible) {
      if (!confirm('Sure hide?')) return
      startTransition(async () => {
        await setProductVisibilityAction(p.id, false)
        setProducts((prev) => prev.map((x) => x.id === p.id ? { ...x, is_visible: false } : x))
      })
    } else {
      startTransition(async () => {
        await setProductVisibilityAction(p.id, true)
        setProducts((prev) => prev.map((x) => x.id === p.id ? { ...x, is_visible: true } : x))
      })
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl font-light text-[#fff8e7]">Products</h1>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 rounded-lg bg-gold-gradient px-4 py-2 text-sm font-semibold text-[#1a0a00] hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Add Product
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          placeholder="Search by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded-lg border border-[rgba(255,215,0,0.2)] bg-[rgba(255,255,255,0.04)] px-4 py-2 text-sm text-[#fff8e7] placeholder-[rgba(255,255,255,0.3)] outline-none focus:border-[rgba(255,215,0,0.5)]"
        />
        {(['all', 'active', 'inactive'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs uppercase tracking-widest transition ${
              filter === f
                ? 'bg-gold-gradient text-[#1a0a00] font-semibold'
                : 'border border-[rgba(255,215,0,0.2)] text-[rgba(255,215,0,0.6)] hover:border-[rgba(255,215,0,0.5)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[rgba(255,215,0,0.1)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[rgba(255,215,0,0.1)] text-left text-xs uppercase text-[rgba(255,215,0,0.5)]">
              <th className="px-4 py-3">Image</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[rgba(255,255,255,0.3)]">
                  No products found.
                </td>
              </tr>
            ) : filtered.map((p) => (
              <tr key={p.id} className="border-b border-[rgba(255,215,0,0.06)] hover:bg-[rgba(255,215,0,0.02)]">
                <td className="px-4 py-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-[rgba(255,255,255,0.05)]">
                    {p.image_url && (
                      <Image src={p.image_url} alt={p.name} fill className="object-contain p-1" sizes="48px" unoptimized />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-[#fff8e7]">{p.name}</td>
                <td className="px-4 py-3 text-[#ffd700]">₹{p.price.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3">
                  <span className={p.stock_quantity === 0 ? 'text-red-400' : 'text-green-400'}>
                    {p.stock_quantity}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${
                    p.is_active
                      ? 'bg-green-900/40 text-green-300'
                      : 'bg-red-900/40 text-red-300'
                  }`}>
                    {p.is_active ? 'In Stock' : 'Out of Stock'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="rounded p-1.5 text-[rgba(255,215,0,0.6)] hover:bg-[rgba(255,215,0,0.1)] hover:text-[#ffd700]"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleEye(p)}
                      disabled={isPending}
                      title={p.is_visible ? 'Visible — click to hide' : 'Hidden — click to show'}
                      className={`rounded p-1.5 transition disabled:opacity-50 ${
                        p.is_visible
                          ? 'text-[rgba(255,255,255,0.4)] hover:bg-[rgba(255,215,0,0.08)] hover:text-[#ffd700]'
                          : 'text-red-400 hover:bg-[rgba(255,0,0,0.1)]'
                      }`}
                    >
                      {p.is_visible
                        ? <Eye className="h-4 w-4" />
                        : <EyeOff className="h-4 w-4" />
                      }
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
