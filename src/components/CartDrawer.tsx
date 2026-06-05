// Stub — replaced in Task 9
'use client'
import { useCartStore } from '@/lib/cart-store'

export default function CartDrawer() {
  const { isOpen } = useCartStore()
  if (!isOpen) return null
  return <div className="fixed inset-0 z-50" />
}
