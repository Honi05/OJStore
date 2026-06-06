'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import ImageUpload from '@/components/admin/ImageUpload'
import { createProductAction, updateProductAction } from '@/actions/products'
import type { DbProduct } from '@/types'

const CATEGORIES = ['Jewellery', 'Home Décor', 'Bookmarks & Keychains']

interface Props {
  product?: DbProduct
}

export default function ProductForm({ product }: Props) {
  const router = useRouter()
  const isEditing = !!product
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? '')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const formData = new FormData(e.currentTarget)
    formData.set('image_url', imageUrl)

    startTransition(async () => {
      const result = isEditing
        ? await updateProductAction(product.id, formData)
        : await createProductAction(formData)

      if (result && 'error' in result) {
        setError(result.error)
      } else {
        router.push('/admin/products')
        router.refresh()
      }
    })
  }

  const inputClass = 'w-full rounded-lg border border-[rgba(255,215,0,0.2)] bg-[rgba(255,255,255,0.04)] px-4 py-2.5 text-sm text-[#fff8e7] placeholder-[rgba(255,255,255,0.25)] outline-none focus:border-[rgba(255,215,0,0.5)]'
  const labelClass = 'mb-1 block text-xs tracking-wider uppercase text-[rgba(255,215,0,0.6)]'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-xl">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Product Name</label>
          <input name="name" required defaultValue={product?.name} className={inputClass} placeholder="Ganesh Lamp" />
        </div>
        <div>
          <label className={labelClass}>Slug (URL key)</label>
          <input name="slug" required defaultValue={product?.slug} className={inputClass} placeholder="ganesh-lamp" />
        </div>
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          name="description"
          rows={4}
          defaultValue={product?.description}
          className={inputClass + ' resize-none'}
          placeholder="Describe the product…"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Price (₹)</label>
          <input name="price" type="number" min="1" required defaultValue={product?.price} className={inputClass} placeholder="999" />
        </div>
        <div>
          <label className={labelClass}>Stock Qty</label>
          <input name="stock_quantity" type="number" min="0" required defaultValue={product?.stock_quantity ?? 0} className={inputClass} placeholder="10" />
        </div>
        <div>
          <label className={labelClass}>Category</label>
          <select name="category" required defaultValue={product?.category ?? ''} className={inputClass}>
            <option value="" disabled className="bg-[#1a0a00] text-[#fff8e7]">Select…</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#1a0a00] text-[#fff8e7]">{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Active (visible on storefront)</label>
        <select name="is_active" defaultValue={String(product?.is_active ?? true)} className={inputClass}>
          <option value="true" className="bg-[#1a0a00] text-[#fff8e7]">Yes — Active</option>
          <option value="false" className="bg-[#1a0a00] text-[#fff8e7]">No — Hidden</option>
        </select>
      </div>

      <ImageUpload currentUrl={imageUrl} onUploaded={setImageUrl} />

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-gold-gradient px-6 py-3 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? 'Saving…' : isEditing ? 'Update Product' : 'Create Product'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/products')}
          className="rounded-lg border border-[rgba(255,215,0,0.2)] px-6 py-3 text-sm text-[rgba(255,255,255,0.5)] hover:text-[#fff8e7]"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
