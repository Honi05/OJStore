// stub for now — Task 6 will write the real implementation
// src/lib/cart-store.ts (STUB — will be replaced by Task 6)
import { create } from 'zustand'

interface CartStore {
  items: { productId: string; quantity: number }[]
  isOpen: boolean
  itemCount: () => number
  openCart: () => void
  closeCart: () => void
}

export const useCartStore = create<CartStore>()(() => ({
  items: [],
  isOpen: false,
  itemCount: () => 0,
  openCart: () => {},
  closeCart: () => {},
}))
