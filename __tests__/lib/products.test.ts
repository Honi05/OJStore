// __tests__/lib/products.test.ts
import { products, getBySlug, filterByCategory } from '@/lib/products'

describe('products catalogue', () => {
  it('has 22 products', () => {
    expect(products).toHaveLength(22)
  })

  it('every product has required fields', () => {
    for (const p of products) {
      expect(p.id).toBeTruthy()
      expect(p.slug).toBeTruthy()
      expect(p.name).toBeTruthy()
      expect(p.price).toBeGreaterThan(0)
      expect(p.images.length).toBeGreaterThan(0)
    }
  })
})

describe('getBySlug', () => {
  it('returns product for valid slug', () => {
    const p = getBySlug('hare-krishna-cuff')
    expect(p?.name).toBe('Hare Krishna Gold Plated Cuff Bangle')
  })

  it('returns undefined for unknown slug', () => {
    expect(getBySlug('nonexistent')).toBeUndefined()
  })
})

describe('filterByCategory', () => {
  it('returns only jewellery products', () => {
    const result = filterByCategory('Jewellery')
    expect(result.every((p) => p.category === 'Jewellery')).toBe(true)
    expect(result.length).toBeGreaterThan(0)
  })

  it('returns all products for undefined category', () => {
    expect(filterByCategory(undefined)).toHaveLength(22)
  })
})
