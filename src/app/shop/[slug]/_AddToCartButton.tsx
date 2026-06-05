'use client'
import { useState } from 'react'
import { useCartStore } from '@/lib/cart-store'

interface Props {
  productId: string
}

export default function AddToCartButton({ productId }: Props) {
  const { add, openCart } = useCartStore()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    add(productId)
    openCart()
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <button
      onClick={handleAdd}
      className="w-full rounded bg-gold-gradient py-3.5 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
    >
      {added ? '✓ Added to Cart' : 'Add to Cart'}
    </button>
  )
}
