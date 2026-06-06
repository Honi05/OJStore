// src/types/index.ts
export type Category = 'Jewellery' | 'Home Décor' | 'Bookmarks & Keychains'

export interface Product {
  id: string       // = slug (for cart compatibility: CartItem.productId = slug)
  slug: string
  name: string
  category: string
  price: number
  description: string
  images: string[] // [image_url] for DB products
  inStock: boolean // derived: stock_quantity > 0
  stock_quantity?: number
  is_active?: boolean
  dbId?: string    // internal UUID from Supabase products table
}

export interface CartItem {
  productId: string  // = product.slug
  quantity: number
}

export interface AddressForm {
  fullName: string
  email: string
  phone: string
  address1: string
  address2: string
  city: string
  state: string
  pincode: string
}

export interface DbProduct {
  id: string           // UUID
  slug: string
  name: string
  description: string
  price: number
  stock_quantity: number
  image_url: string
  category: string
  is_active: boolean   // true = in stock, false = out of stock
  is_visible: boolean  // true = shown on homepage (eye toggle)
  created_at: string
  updated_at: string
}
