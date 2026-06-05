// src/app/api/checkout/create-order/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Razorpay from 'razorpay'
import { products } from '@/lib/products'
import type { CartItem } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { items }: { items: CartItem[] } = body

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    // Server-side total computation — never trust client amount
    const amount = items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId)
      if (!product) return sum
      return sum + product.price * item.quantity
    }, 0)

    if (amount <= 0) {
      return NextResponse.json({ error: 'Invalid cart items' }, { status: 400 })
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    })

    const order = await razorpay.orders.create({
      amount: amount * 100, // paise
      currency: 'INR',
      receipt: `ojas_${Date.now()}`,
    })

    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency })
  } catch (err) {
    console.error('create-order error', err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
