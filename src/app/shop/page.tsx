import { Suspense } from 'react'
import ShopContent from './_ShopContent'
import { fetchActiveProducts } from '@/lib/db-products'

export default async function ShopPage() {
  const products = await fetchActiveProducts()
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center text-[rgba(255,255,255,0.4)]">Loading…</div>}>
      <ShopContent initialProducts={products} />
    </Suspense>
  )
}
