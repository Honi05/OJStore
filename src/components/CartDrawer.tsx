'use client'
import Image from 'next/image'
import Link from 'next/link'
import { X, Minus, Plus, Trash2 } from 'lucide-react'
import { useCartStore } from '@/lib/cart-store'
import { useProducts } from '@/contexts/products-context'
import { calcShipping, SHIPPING_THRESHOLD } from '@/lib/shipping'

export default function CartDrawer() {
  const products = useProducts()
  const { items, isOpen, closeCart, remove, updateQty, total } = useCartStore()
  const subtotal = total(products)
  const shipping = calcShipping(subtotal)
  const orderTotal = subtotal + shipping

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col border-l border-[rgba(255,215,0,0.15)] bg-[#1a0a2e] shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[rgba(255,215,0,0.15)] px-5 py-4">
          <h2 className="font-serif text-lg text-[#fff8e7]">Your Cart</h2>
          <button onClick={closeCart} aria-label="Close cart" className="text-[rgba(255,255,255,0.6)] hover:text-[#ffd700]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="mt-8 text-center text-sm text-[rgba(255,255,255,0.5)]">Your cart is empty.</p>
          ) : (
            <ul className="flex flex-col gap-5">
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId)
                if (!product) return null
                return (
                  <li key={item.productId} className="flex gap-4">
                    <div className="product-frame relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-contain p-2"
                        sizes="80px"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1">
                      <p className="text-sm text-[#fff8e7]">{product.name}</p>
                      <p className="text-sm text-[#ffd700]">₹{product.price.toLocaleString('en-IN')}</p>
                      <div className="mt-auto flex items-center gap-3">
                        <button
                          onClick={() => updateQty(item.productId, item.quantity - 1)}
                          className="text-[rgba(255,255,255,0.6)] hover:text-[#ffd700]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-5 text-center text-sm text-[#fff8e7]">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.productId, item.quantity + 1)}
                          className="text-[rgba(255,255,255,0.6)] hover:text-[#ffd700]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => remove(item.productId)}
                          className="ml-auto text-[rgba(255,255,255,0.4)] hover:text-red-400"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[rgba(255,215,0,0.15)] px-5 py-5">
            <div className="flex flex-col gap-2 mb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[rgba(255,255,255,0.7)]">Subtotal</span>
                <span className="text-[#fff8e7]">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[rgba(255,255,255,0.7)]">Shipping</span>
                {shipping === 0
                  ? <span className="text-green-400">Free</span>
                  : <span className="text-[#fff8e7]">₹{shipping}</span>
                }
              </div>
              <div className="flex justify-between border-t border-[rgba(255,215,0,0.1)] pt-2">
                <span className="font-semibold text-[#fff8e7]">Total</span>
                <span className="font-semibold text-[#ffd700]">₹{orderTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <p className="mb-3 text-center text-xs text-[rgba(255,255,255,0.35)]">
              Prices include GST
              {shipping > 0 && ` · Free shipping on orders ₹${SHIPPING_THRESHOLD.toLocaleString('en-IN')}+`}
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full rounded bg-gold-gradient py-3 text-center text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
            >
              Checkout
            </Link>
          </div>
        )}
      </aside>
    </>
  )
}
