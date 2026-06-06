'use server'
import { supabase } from '@/lib/supabase'
import { createServerSupabase } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

async function requireAdmin(): Promise<{ error: string } | null> {
  const serverSupabase = await createServerSupabase()
  const { data: { session } } = await serverSupabase.auth.getSession()
  const allowedEmails = (process.env.ADMIN_EMAILS ?? process.env.ADMIN_EMAIL ?? '').split(',').map(e => e.trim())
  if (!session || !allowedEmails.includes(session.user.email ?? '')) {
    return { error: 'Unauthorized' }
  }
  return null
}

export async function createProductAction(formData: FormData) {
  const authError = await requireAdmin()
  if (authError) return authError

  const name = formData.get('name') as string
  const slug = (formData.get('slug') as string).trim().toLowerCase().replace(/\s+/g, '-')
  const description = formData.get('description') as string
  const price = parseInt(formData.get('price') as string, 10)
  const stock_quantity = parseInt(formData.get('stock_quantity') as string, 10)
  const category = formData.get('category') as string
  const is_active = formData.get('is_active') === 'true'
  const image_url = formData.get('image_url') as string

  if (!name || !slug || price <= 0 || stock_quantity < 0 || !category) {
    return { error: 'Missing or invalid fields.' }
  }

  const { error } = await supabase.from('products').insert({
    name, slug, description, price, stock_quantity, category, is_active, image_url,
  })

  if (error) return { error: error.message }

  revalidatePath('/admin/products')
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}

export async function updateProductAction(id: string, formData: FormData) {
  const authError = await requireAdmin()
  if (authError) return authError

  const name = formData.get('name') as string
  const slug = (formData.get('slug') as string).trim().toLowerCase().replace(/\s+/g, '-')
  const description = formData.get('description') as string
  const price = parseInt(formData.get('price') as string, 10)
  const stock_quantity = parseInt(formData.get('stock_quantity') as string, 10)
  const category = formData.get('category') as string
  const is_active = formData.get('is_active') === 'true'
  const image_url = formData.get('image_url') as string

  if (!name || !slug || price <= 0 || stock_quantity < 0 || !category) {
    return { error: 'Missing or invalid fields.' }
  }

  const { error } = await supabase
    .from('products')
    .update({ name, slug, description, price, stock_quantity, category, is_active, image_url })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/products')
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}

export async function setProductVisibilityAction(id: string, visible: boolean) {
  const authError = await requireAdmin()
  if (authError) return authError

  const { error } = await supabase
    .from('products')
    .update({ is_visible: visible })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/products')
  revalidatePath('/')
  revalidatePath('/shop')
  return { success: true }
}

export async function uploadProductImageAction(formData: FormData): Promise<{ url?: string; error?: string }> {
  const authError = await requireAdmin()
  if (authError) return authError

  const file = formData.get('file') as File
  if (!file || file.size === 0) return { error: 'No file provided.' }

  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext ?? '')) {
    return { error: 'Only JPG, PNG, or WEBP files are allowed.' }
  }

  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const buffer = Buffer.from(await file.arrayBuffer())

  const { error } = await supabase.storage
    .from('product-images')
    .upload(filename, buffer, { contentType: file.type, upsert: false })

  if (error) return { error: error.message }

  const { data } = supabase.storage.from('product-images').getPublicUrl(filename)
  return { url: data.publicUrl }
}
