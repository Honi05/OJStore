import { notFound } from 'next/navigation'
import ProductForm from '@/components/admin/ProductForm'
import { fetchProductByIdAdmin } from '@/lib/db-products'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params
  const product = await fetchProductByIdAdmin(id)
  if (!product) notFound()

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-light text-[#fff8e7]">Edit Product</h1>
      <ProductForm product={product} />
    </div>
  )
}
