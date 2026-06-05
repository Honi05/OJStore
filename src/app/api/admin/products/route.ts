import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase-server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  const sb = await createServerSupabase()
  const { data: { session } } = await sb.auth.getSession()
  if (!session || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
