// src/types/index.ts
export type Category = 'Jewellery' | 'Home Décor' | 'Bookmarks & Keychains'

export interface Product {
  id: string
  slug: string
  name: string
  category: Category
  price: number        // INR, whole number
  description: string
  images: string[]     // paths like '/products/foo.jpg'
  inStock: boolean
}

export interface CartItem {
  productId: string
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
