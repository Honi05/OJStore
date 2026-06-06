'use server'
import { supabase } from '@/lib/supabase'
import { createServerSupabase } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

const VALID_STATUSES = ['Pending', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] as const
type OrderStatus = typeof VALID_STATUSES[number]

export async function updateOrderStatusAction(orderId: string, status: OrderStatus) {
  const serverSupabase = await createServerSupabase()
  const { data: { session } } = await serverSupabase.auth.getSession()
  const allowedEmails = (process.env.ADMIN_EMAILS ?? process.env.ADMIN_EMAIL ?? '').split(',').map(e => e.trim())
  if (!session || !allowedEmails.includes(session.user.email ?? '')) {
    return { error: 'Unauthorized' }
  }

  if (!VALID_STATUSES.includes(status)) return { error: 'Invalid status.' }

  const { error } = await supabase
    .from('orders')
    .update({ order_status: status })
    .eq('id', orderId)

  if (error) return { error: error.message }

  revalidatePath('/admin/orders')
  revalidatePath('/admin/dashboard')
  return { success: true }
}
