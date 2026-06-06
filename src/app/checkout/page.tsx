// src/app/checkout/page.tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useCartStore } from '@/lib/cart-store'
import { useProducts } from '@/contexts/products-context'
import { calcShipping, SHIPPING_THRESHOLD } from '@/lib/shipping'
import type { AddressForm } from '@/types'

type Step = 'address' | 'payment' | 'confirmation'

const EMPTY_FORM: AddressForm = {
  fullName: '', email: '', phone: '',
  address1: '', address2: '', city: '', state: '', pincode: '',
}

function validate(form: AddressForm): Partial<Record<keyof AddressForm, string>> {
  const errors: Partial<Record<keyof AddressForm, string>> = {}
  if (!form.fullName.trim()) errors.fullName = 'Required'
  if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Valid email required'
  if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) errors.phone = '10-digit phone required'
  if (!form.address1.trim()) errors.address1 = 'Required'
  if (!form.city.trim()) errors.city = 'Required'
  if (!form.state.trim()) errors.state = 'Required'
  if (!form.pincode.trim() || !/^\d{6}$/.test(form.pincode)) errors.pincode = '6-digit pincode required'
  return errors
}

export default function CheckoutPage() {
  const products = useProducts()
  const router = useRouter()
  const { items, total, clear } = useCartStore()
  const subtotal = total(products)
  const shipping = calcShipping(subtotal)
  const orderTotal = subtotal + shipping
  const [step, setStep] = useState<Step>('address')
  const [form, setForm] = useState<AddressForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof AddressForm, string>>>({})
  const [orderId, setOrderId] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [loading, setLoading] = useState(false)

  if (items.length === 0 && step !== 'confirmation') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-[rgba(255,255,255,0.6)]">Your cart is empty.</p>
        <button
          onClick={() => router.push('/shop')}
          className="rounded bg-gold-gradient px-6 py-2.5 text-sm font-semibold tracking-widest uppercase text-[#1a0a00]"
        >
          Shop Now
        </button>
      </div>
    )
  }

  function handleAddressSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setStep('payment')
  }

  async function handlePayment() {
    setLoading(true)
    setPaymentError('')
    try {
      // Create order server-side
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create order')

      // Load Razorpay checkout.js dynamically
      await new Promise<void>((resolve, reject) => {
        if ((window as unknown as Record<string, unknown>).Razorpay) { resolve(); return }
        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'
        script.onload = () => resolve()
        script.onerror = () => reject(new Error('Razorpay script failed to load'))
        document.body.appendChild(script)
      })

      // Open Razorpay modal
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const RazorpayClass = (window as any).Razorpay
      const rzp = new RazorpayClass({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency,
        name: 'Ojas Collection',
        description: 'Sacred Crafts of India',
        prefill: { name: form.fullName, email: form.email, contact: form.phone },
        theme: { color: '#ffd700' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          // Verify signature server-side
          const verifyRes = await fetch('/api/checkout/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...response, address: form, items }),
          })
          const verifyData = await verifyRes.json()
          if (verifyData.success) {
            setOrderId(response.razorpay_order_id)
            clear()
            setStep('confirmation')
          } else {
            setPaymentError('Payment verification failed. Please contact support.')
          }
        },
      })
      rzp.open()
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  // Step indicator
  const steps: Step[] = ['address', 'payment', 'confirmation']
  const stepLabels = ['Address', 'Payment', 'Confirmed']

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      {/* Step indicator */}
      <div className="mb-10 flex items-center justify-center gap-0">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center">
            <div
              className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full text-xs font-semibold ${
                step === s
                  ? 'bg-gold-gradient text-[#1a0a00]'
                  : steps.indexOf(step) > i
                  ? 'border border-[#ffd700] text-[#ffd700]'
                  : 'border border-[rgba(255,215,0,0.3)] text-[rgba(255,255,255,0.4)]'
              }`}
            >
              {i + 1}
            </div>
            <span className={`ml-1.5 hidden sm:inline text-xs ${step === s ? 'text-[#ffd700]' : 'text-[rgba(255,255,255,0.4)]'}`}>
              {stepLabels[i]}
            </span>
            {i < steps.length - 1 && <div className="mx-2 sm:mx-4 h-px w-8 sm:w-12 bg-[rgba(255,215,0,0.2)]" />}
          </div>
        ))}
      </div>

      {/* ── Step 1: Address ────────────────────────────── */}
      {step === 'address' && (
        <form onSubmit={handleAddressSubmit} className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl text-[#fff8e7]">Delivery Address</h2>
          {(
            [
              { key: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Priya Sharma' },
              { key: 'email', label: 'Email', type: 'email', placeholder: 'priya@example.com' },
              { key: 'phone', label: 'Phone', type: 'tel', placeholder: '9876543210' },
              { key: 'address1', label: 'Address Line 1', type: 'text', placeholder: 'Flat / House / Street' },
              { key: 'address2', label: 'Address Line 2 (optional)', type: 'text', placeholder: 'Landmark' },
              { key: 'city', label: 'City', type: 'text', placeholder: 'Mumbai' },
              { key: 'state', label: 'State', type: 'text', placeholder: 'Maharashtra' },
              { key: 'pincode', label: 'Pincode', type: 'text', placeholder: '400001' },
            ] as const
          ).map(({ key, label, type, placeholder }) => (
            <div key={key} className="flex flex-col gap-1">
              <label className="text-xs tracking-wider uppercase text-[rgba(255,215,0,0.6)]">{label}</label>
              <input
                type={type}
                value={form[key]}
                placeholder={placeholder}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="rounded border border-[rgba(255,215,0,0.2)] bg-[rgba(255,255,255,0.05)] px-4 py-2.5 text-sm text-[#fff8e7] placeholder-[rgba(255,255,255,0.25)] outline-none focus:border-[rgba(255,215,0,0.5)]"
              />
              {errors[key] && <p className="text-xs text-red-400">{errors[key]}</p>}
            </div>
          ))}
          <button
            type="submit"
            className="mt-2 rounded bg-gold-gradient py-3 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
          >
            Continue to Payment
          </button>
        </form>
      )}

      {/* ── Step 2: Payment ────────────────────────────── */}
      {step === 'payment' && (
        <div className="flex flex-col gap-6">
          <h2 className="font-serif text-2xl text-[#fff8e7]">Order Summary</h2>
          <ul className="flex flex-col gap-3">
            {items.map((item) => {
              const product = products.find((p) => p.id === item.productId)
              if (!product) return null
              return (
                <li key={item.productId} className="flex items-center gap-4">
                  <div className="product-frame relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg">
                    <Image src={product.images[0]} alt={product.name} fill className="object-contain p-1" sizes="56px" />
                  </div>
                  <div className="flex flex-1 justify-between">
                    <span className="text-sm text-[#fff8e7]">{product.name} × {item.quantity}</span>
                    <span className="text-sm text-[#ffd700]">₹{(product.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="border-t border-[rgba(255,215,0,0.15)] pt-4 flex flex-col gap-2 text-sm">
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
            <p className="text-xs text-[rgba(255,255,255,0.35)]">Prices include GST</p>
          </div>
          {/* Accepted payment methods */}
          <div className="rounded-lg border border-[rgba(255,215,0,0.12)] bg-[rgba(255,255,255,0.03)] px-4 py-3">
            <p className="mb-2 text-xs tracking-wider uppercase text-[rgba(255,215,0,0.5)]">Accepted payments</p>
            <div className="flex flex-wrap gap-2">
              {['UPI', 'Google Pay', 'PhonePe', 'Paytm', 'Debit / Credit Card', 'Net Banking'].map((m) => (
                <span key={m} className="rounded border border-[rgba(255,215,0,0.2)] px-2.5 py-1 text-xs text-[rgba(255,215,0,0.65)]">
                  {m}
                </span>
              ))}
            </div>
          </div>
          <p className="text-xs text-[rgba(255,215,0,0.5)]">✦ Delivery in 2–3 business days after payment confirmation</p>
          {paymentError && <p className="text-sm text-red-400">{paymentError}</p>}
          <button
            onClick={handlePayment}
            disabled={loading}
            className="rounded bg-gold-gradient py-3.5 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? 'Processing…' : `Pay ₹${orderTotal.toLocaleString('en-IN')} via UPI / Card`}
          </button>
          <button
            onClick={() => setStep('address')}
            className="text-center text-xs text-[rgba(255,215,0,0.5)] hover:text-[#ffd700]"
          >
            ← Edit Address
          </button>
        </div>
      )}

      {/* ── Step 3: Confirmation ───────────────────────── */}
      {step === 'confirmation' && (
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(255,215,0,0.15)] text-3xl">
            ✓
          </div>
          <h2 className="font-serif text-3xl text-[#fff8e7]">Order Confirmed!</h2>
          <p className="text-sm text-[rgba(255,248,231,0.65)]">
            Thank you for your purchase. Your order has been received.
          </p>
          {orderId && (
            <p className="rounded bg-[rgba(255,255,255,0.06)] px-4 py-2 text-xs text-[rgba(255,215,0,0.7)]">
              Order ID: {orderId}
            </p>
          )}
          <button
            onClick={() => router.push('/shop')}
            className="mt-4 rounded bg-gold-gradient px-8 py-3 text-sm font-semibold tracking-widest uppercase text-[#1a0a00] transition hover:opacity-90"
          >
            Continue Shopping
          </button>
        </div>
      )}
    </div>
  )
}
