import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { fetchProductBySlug, fetchActiveProducts } from '@/lib/db-products'
import ProductCard from '@/components/ProductCard'
import AddToCartButton from './_AddToCartButton'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const products = await fetchActiveProducts()
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const product = await fetchProductBySlug(slug)
  if (!product) return {}
  return { title: `${product.name} — Ojas Collection`, description: product.description }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product = await fetchProductBySlug(slug)
  if (!product) notFound()

  const allProducts = await fetchActiveProducts()
  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-8 flex gap-2 text-xs text-[rgba(255,255,255,0.4)]">
        <Link href="/" className="hover:text-[#ffd700]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#ffd700]">Shop</Link>
        <span>/</span>
        <span className="text-[rgba(255,255,255,0.7)]">{product.name}</span>
      </nav>

      {/* Main product section */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        {/* Images */}
        <div className="flex flex-col gap-3">
          <div className="product-frame relative aspect-square w-full overflow-hidden rounded-2xl">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              priority
              className="object-contain p-10"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <div
                  key={i}
                  className="product-frame relative aspect-square w-20 flex-shrink-0 overflow-hidden rounded-lg border border-[rgba(255,215,0,0.2)]"
                >
                  <Image
                    src={img}
                    alt={`${product.name} ${i + 1}`}
                    fill
                    className="object-contain p-2"
                    sizes="80px"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-5">
          <span className="text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
            {product.category}
          </span>
          <h1 className="font-serif text-3xl font-light text-[#fff8e7] sm:text-4xl">
            {product.name}
          </h1>
          <p className="font-serif text-2xl text-[#ffd700]">
            ₹{product.price.toLocaleString('en-IN')}
          </p>
          <p className="text-sm leading-relaxed text-[rgba(255,248,231,0.65)]">
            {product.description}
          </p>
          <div className="mt-2">
            {product.inStock ? (
              <AddToCartButton productId={product.id} />
            ) : (
              <a
                href="https://wa.me/919352302829"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded bg-[#25D366]/10 py-3.5 text-sm text-[#25D366] transition hover:bg-[#25D366]/20"
              >
                Not in stock — contact on WhatsApp for orders
              </a>
            )}
          </div>
          <p className="text-xs text-[rgba(255,215,0,0.55)]">
            ✦ Delivery in 2–3 business days &nbsp;·&nbsp; UPI · Cards · Net Banking
          </p>
          <Link
            href="/shop"
            className="text-center text-xs tracking-widest uppercase text-[rgba(255,215,0,0.5)] hover:text-[#ffd700]"
          >
            ← Back to Shop
          </Link>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16">
          <p className="mb-6 text-xs tracking-[0.3em] uppercase text-[rgba(255,215,0,0.6)]">
            You May Also Like
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
