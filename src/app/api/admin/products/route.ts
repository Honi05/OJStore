import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase-server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const sb = await createServerSupabase()
  const { data: { session } } = await sb.auth.getSession()
  const allowedEmails = (process.env.ADMIN_EMAILS ?? process.env.ADMIN_EMAIL ?? '').split(',').map(e => e.trim())
  if (!session || !allowedEmails.includes(session.user.email ?? '')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
