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
          <h3 className="font-serif text-base text-[#fff8e7] transition hover:text-[#ffd700]">
            {product.name}
          </h3>
        </Link>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-serif text-lg text-[#ffd700]">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.inStock ? (
            <button
              onClick={handleAdd}
              className="rounded bg-gold-gradient px-3 py-1.5 text-xs font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
            >
              Add
            </button>
          ) : (
            <a
              href="https://wa.me/919352302829"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded bg-[#25D366]/10 px-3 py-1.5 text-xs text-[#25D366] transition hover:bg-[#25D366]/20"
            >
              Contact
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
