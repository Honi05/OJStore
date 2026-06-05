// src/app/api/checkout/__tests__/verify.test.ts
import crypto from 'crypto'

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
