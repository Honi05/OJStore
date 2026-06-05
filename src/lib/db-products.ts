// src/lib/db-products.ts
import { supabase } from '@/lib/supabase'
import type { DbProduct, Product } from '@/types'

function toStorefrontProduct(p: DbProduct): Product {
  return {
    id: p.slug,
    slug: p.slug,
    name: p.name,
    category: p.category,
    price: p.price,
    description: p.description,
    images: [p.image_url],
    inStock: p.stock_quantity > 0,
    stock_quantity: p.stock_quantity,
    is_active: p.is_active,
    dbId: p.id,
  }
}

export async function fetchActiveProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('fetchActiveProducts error:', error)
    return []
  }
  return (data as DbProduct[]).map(toStorefrontProduct)
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (error || !data) return null
  return toStorefrontProduct(data as DbProduct)
}

export async function fetchAllProductsAdmin(): Promise<DbProduct[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('fetchAllProductsAdmin error:', error)
    return []
  }
  return data as DbProduct[]
}

export async function fetchProductByIdAdmin(id: string): Promise<DbProduct | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) return null
  return data as DbProduct
}
