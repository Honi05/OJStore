import { Suspense } from 'react'
import ShopContent from './_ShopContent'

export default function ShopPage() {
  return (
    <Suspense>
      <ShopContent />
    </Suspense>
  )
}
