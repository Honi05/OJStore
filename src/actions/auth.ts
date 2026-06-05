'use server'
import { createServerSupabase } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'

export async function signInAction(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const rawRedirect = formData.get('redirectTo') as string
  const redirectTo = rawRedirect?.startsWith('/') ? rawRedirect : '/admin/dashboard'

  const supabase = await createServerSupabase()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { error: 'Invalid email or password.' }
  }

  redirect(redirectTo)
}

export async function signOutAction() {
  const supabase = await createServerSupabase()
  await supabase.auth.signOut()
  redirect('/admin/login')
}
