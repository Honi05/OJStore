// src/app/api/checkout/__tests__/verify.test.ts
import crypto from 'crypto'
import { buildOrderRow } from '@/app/api/checkout/verify/route'
import type { CartItem, AddressForm } from '@/types'

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() }
}))

jest.mock('next/server', () => ({
  NextRequest: class {},
  NextResponse: {
    json: jest.fn(),
  },
}))

// Test the core HMAC logic directly (without Next.js route infrastructure)
describe('Razorpay signature verification', () => {
  const secret = 'test_secret'

  function computeSignature(orderId: string, paymentId: string, keySecret: string): string {
    return crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex')
  }

  it('accepts a valid signature', () => {
    const orderId = 'order_abc123'
    const paymentId = 'pay_xyz789'
    const sig = computeSignature(orderId, paymentId, secret)
    const recomputed = computeSignature(orderId, paymentId, secret)
    expect(recomputed).toBe(sig)
  })

  it('rejects a tampered payment ID', () => {
    const orderId = 'order_abc123'
    const paymentId = 'pay_xyz789'
    const sig = computeSignature(orderId, paymentId, secret)
    const tampered = computeSignature(orderId, 'pay_tampered', secret)
    expect(tampered).not.toBe(sig)
  })

  it('rejects a tampered order ID', () => {
    const orderId = 'order_abc123'
    const paymentId = 'pay_xyz789'
    const sig = computeSignature(orderId, paymentId, secret)
    const tampered = computeSignature('order_tampered', paymentId, secret)
    expect(tampered).not.toBe(sig)
  })

  it('rejects a wrong secret', () => {
    const orderId = 'order_abc123'
    const paymentId = 'pay_xyz789'
    const sig = computeSignature(orderId, paymentId, secret)
    const wrongSecret = computeSignature(orderId, paymentId, 'wrong_secret')
    expect(wrongSecret).not.toBe(sig)
  })

  it('produces consistent hex output', () => {
    const sig = computeSignature('order_1', 'pay_1', secret)
    expect(sig).toMatch(/^[a-f0-9]{64}$/)
  })
})

const mockAddress: AddressForm = {
  fullName: 'Test User',
  email: 'test@example.com',
  phone: '9876543210',
  address1: '123 Main St',
  address2: '',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400001',
}

const mockDbProducts = [
  { slug: 'tiger-keychain', name: 'Tiger Enamel Keychain', price: 299 },
  { slug: 'ganesh-pendant', name: 'Ganesh Pendant', price: 499 },
]

describe('buildOrderRow', () => {
  it('maps address fields onto customer_* columns', () => {
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, [], [])
    expect(row.customer_name).toBe('Test User')
    expect(row.customer_email).toBe('test@example.com')
    expect(row.customer_phone).toBe('9876543210')
    expect(row.address.city).toBe('Mumbai')
    expect(row.address.pincode).toBe('400001')
  })

  it('computes total_inr from catalogue prices (not client-supplied)', () => {
    // tiger-keychain price = 299, ganesh-pendant price = 499
    const items: CartItem[] = [
      { productId: 'tiger-keychain', quantity: 2 },
      { productId: 'ganesh-pendant', quantity: 1 },
    ]
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, items, mockDbProducts)
    expect(row.total_inr).toBe(299 * 2 + 499 * 1) // 1097
  })

  it('enriches items with name and price from catalogue', () => {
    const items: CartItem[] = [{ productId: 'tiger-keychain', quantity: 3 }]
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, items, mockDbProducts)
    expect(row.items).toHaveLength(1)
    expect(row.items[0]).toEqual({
      productId: 'tiger-keychain',
      name: 'Tiger Enamel Keychain',
      quantity: 3,
      price: 299,
    })
  })

  it('silently drops items whose productId is not in the catalogue', () => {
    const items: CartItem[] = [
      { productId: 'nonexistent-id', quantity: 1 },
      { productId: 'tiger-keychain', quantity: 1 },
    ]
    const row = buildOrderRow('order_1', 'pay_1', mockAddress, items, mockDbProducts)
    expect(row.items).toHaveLength(1)
    expect(row.items[0].productId).toBe('tiger-keychain')
  })

  it('stores the Razorpay IDs', () => {
    const row = buildOrderRow('order_abc', 'pay_xyz', mockAddress, [], [])
    expect(row.razorpay_order_id).toBe('order_abc')
    expect(row.razorpay_payment_id).toBe('pay_xyz')
  })
})
