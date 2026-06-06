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
        <Link href="/" className="font-serif text-sm sm:text-xl tracking-wide sm:tracking-widest uppercase text-gold-gradient">
          Ojas Collection
        </Link>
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
        <button
          onClick={openCart}
          aria-label="Open cart"
          className="relative text-[#fff8e7] transition hover:text-[#ffd700]"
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
