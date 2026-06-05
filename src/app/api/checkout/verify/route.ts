import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { supabase } from '@/lib/supabase'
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
  items: CartItem[],
  dbProducts: Array<{ slug: string; name: string; price: number }>
): OrderRow {
  const lineItems = items
    .map((item) => {
      const product = dbProducts.find((p) => p.slug === item.productId)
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
    address: { address1: address.address1, address2: address.address2, city: address.city, state: address.state, pincode: address.pincode },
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
        typeof address !== 'object' || address === null || !Array.isArray(items)) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 })
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(payload)
      .digest('hex')

    const expectedBuf = Buffer.from(expected, 'hex')
    const actualBuf = Buffer.from(razorpay_signature, 'hex')
    const signatureValid = expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf)
    if (!signatureValid) {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 })
    }

    // Fetch product data from DB for order row + stock deduction
    const slugs = items.map((i) => i.productId)
    const { data: dbProducts, error: dbError } = await supabase
      .from('products')
      .select('slug, name, price, stock_quantity')
      .in('slug', slugs)

    if (dbError || !dbProducts) {
      console.error('verify: failed to fetch products', dbError)
      return NextResponse.json({ success: false, error: 'Product lookup failed' }, { status: 500 })
    }

    // Insert order record
    const row = buildOrderRow(razorpay_order_id, razorpay_payment_id, address, items, dbProducts)

    if (items.length > 0 && row.total_inr > 0) {
      const { error: insertError } = await supabase.from('orders').insert(row)
      if (insertError) {
        console.error('supabase insert error', insertError)
      }
    }

    // Deduct stock for each purchased item
    for (const item of items) {
      const dbProduct = dbProducts.find((p) => p.slug === item.productId)
      if (!dbProduct) continue

      const newQty = Math.max(0, dbProduct.stock_quantity - item.quantity)
      const { error: stockError } = await supabase
        .from('products')
        .update({ stock_quantity: newQty })
        .eq('slug', item.productId)
        .gte('stock_quantity', item.quantity)

      if (stockError) {
        console.error(`stock deduction failed for ${item.productId}:`, stockError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('verify error', err)
    return NextResponse.json({ success: false, error: 'Verification failed' }, { status: 500 })
  }
}
