// src/app/layout.tsx
import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import CartDrawer from '@/components/CartDrawer'
import Footer from '@/components/Footer'
import WhatsAppButton from '@/components/WhatsAppButton'
import { fetchActiveProducts } from '@/lib/db-products'
import { ProductsProvider } from '@/contexts/products-context'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '600'],
  variable: '--font-cormorant',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Ojas Collection — Sacred Crafts of India',
  description: 'Premium devotional jewellery, home décor, and ornamental art inspired by Indian spiritual traditions.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await fetchActiveProducts()
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body>
        <ProductsProvider products={products}>
          <Navbar />
          <CartDrawer />
          <main className="pt-16">{children}</main>
          <Footer />
          <WhatsAppButton />
        </ProductsProvider>
      </body>
    </html>
  )
}
