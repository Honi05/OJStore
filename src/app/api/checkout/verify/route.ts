import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabase } from '@/lib/supabase'
import { products } from '@/lib/products'
import type { CartItem, AddressForm } from '@/types'

interface OrderRow {
  razorpay_order_id: string
  razorpay_payment_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  address: { address1: string; address2: string; city: string; state: string; pincode: string }
  items: Array<{ productId: string; name: string; quantity: number; price: number }>
  total_inr: number
}

export function buildOrderRow(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  address: AddressForm,
  items: CartItem[]
): OrderRow {
  const lineItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (!product) return null
      return { productId: item.productId, name: product.name, quantity: item.quantity, price: product.price }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)

  return {
    razorpay_order_id,
    razorpay_payment_id,
    customer_name: address.fullName,
    customer_email: address.email,
    customer_phone: address.phone,
    address: {
      address1: address.address1,
      address2: address.address2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
    items: lineItems,
    total_inr: lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      razorpay_order_id: string
      razorpay_payment_id: string
      razorpay_signature: string
      address: AddressForm
      items: CartItem[]
    }
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, address, items } = body

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature ||
        typeof address !== 'object' || address === null ||
        !Array.isArray(items)) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 })
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(payload)
      .digest('hex')

    if (expected !== razorpay_signature) {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 })
    }

    const row = buildOrderRow(razorpay_order_id, razorpay_payment_id, address, items)
    if (items.length > 0 && row.total_inr === 0) {
      console.error('order insert skipped: all item productIds unknown', { razorpay_order_id })
    } else {
      const { error } = await supabase.from('orders').insert(row)
      if (error) {
        console.error('supabase insert error', error)
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('verify error', err)
    return NextResponse.json({ success: false, error: 'Verification failed' }, { status: 500 })
  }
}
