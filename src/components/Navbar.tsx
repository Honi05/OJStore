'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/lib/cart-store'
import { ShoppingBag, Menu, X } from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export default function Navbar() {
  const { itemCount, openCart } = useCartStore()
  const count = itemCount()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-[rgba(255,215,0,0.15)] bg-[rgba(20,8,30,0.7)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-serif text-sm sm:text-xl tracking-wide sm:tracking-widest uppercase text-gold-gradient">
          Ojas Collection
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex gap-8">
          {navLinks.map(({ label, href }) => (
            <Link key={href} href={href} className="text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-[#ffd700]">
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side: cart + hamburger */}
        <div className="flex items-center gap-3">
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

          <button
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle menu"
            className="sm:hidden text-[#fff8e7] transition hover:text-[#ffd700]"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-[rgba(255,215,0,0.1)] bg-[rgba(20,8,30,0.95)]">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="block px-6 py-3 text-sm tracking-widest uppercase text-[rgba(255,248,231,0.7)] transition hover:text-[#ffd700] hover:bg-[rgba(255,215,0,0.04)]"
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
