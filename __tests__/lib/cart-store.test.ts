// __tests__/lib/cart-store.test.ts
import { act, renderHook } from '@testing-library/react'
import { useCartStore } from '@/lib/cart-store'
import type { Product } from '@/types'

const mockProducts: Product[] = [
  {
    id: 'p1', slug: 'p1', name: 'Product 1', category: 'Jewellery',
    price: 1000, description: '', images: [], inStock: true,
  },
  {
    id: 'p2', slug: 'p2', name: 'Product 2', category: 'Jewellery',
    price: 500, description: '', images: [], inStock: true,
  },
]

beforeEach(() => {
  useCartStore.getState().clear()
})

test('add increases item count', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => { result.current.add('p1') })
  expect(result.current.itemCount()).toBe(1)
})

test('add same product increments quantity', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.add('p1')
  })
  expect(result.current.items).toHaveLength(1)
  expect(result.current.items[0].quantity).toBe(2)
})

test('remove deletes the item', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.remove('p1')
  })
  expect(result.current.items).toHaveLength(0)
})

test('updateQty to 0 removes item', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.updateQty('p1', 0)
  })
  expect(result.current.items).toHaveLength(0)
})

test('total calculates correctly', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.add('p1')
    result.current.add('p2')
  })
  expect(result.current.total(mockProducts)).toBe(2500)
})

test('clear empties the cart', () => {
  const { result } = renderHook(() => useCartStore())
  act(() => {
    result.current.add('p1')
    result.current.clear()
  })
  expect(result.current.items).toHaveLength(0)
})
