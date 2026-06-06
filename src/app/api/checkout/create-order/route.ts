import { NextRequest, NextResponse } from 'next/server'
import Razorpay from 'razorpay'
import { supabase } from '@/lib/supabase'
import { calcShipping } from '@/lib/shipping'
import type { CartItem } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { items }: { items: CartItem[] } = body

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    // Fetch current prices from DB (never trust client-submitted amounts)
    const slugs = items.map((i) => i.productId)
    const { data: dbProducts, error: dbError } = await supabase
      .from('products')
      .select('slug, price, stock_quantity, is_active')
      .in('slug', slugs)

    if (dbError) {
      return NextResponse.json({ error: 'Failed to fetch product data' }, { status: 500 })
    }

    // Validate each item is active and in stock
    for (const item of items) {
      const dbProduct = dbProducts?.find((p) => p.slug === item.productId)
      if (!dbProduct) return NextResponse.json({ error: `Product not found: ${item.productId}` }, { status: 400 })
      if (!dbProduct.is_active) return NextResponse.json({ error: `Product unavailable: ${item.productId}` }, { status: 400 })
      if (dbProduct.stock_quantity < item.quantity) {
        return NextResponse.json({ error: `Insufficient stock for: ${item.productId}` }, { status: 400 })
      }
    }

    const subtotal = items.reduce((sum, item) => {
      const p = dbProducts?.find((p) => p.slug === item.productId)
      return sum + (p ? p.price * item.quantity : 0)
    }, 0)

    if (subtotal <= 0) {
      return NextResponse.json({ error: 'Invalid cart total' }, { status: 400 })
    }

    const amount = subtotal + calcShipping(subtotal)

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    })

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `ojas_${Date.now()}`,
    })

    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency })
  } catch (err) {
    console.error('create-order error', err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
