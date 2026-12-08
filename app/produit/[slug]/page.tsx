import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Shell } from '@/components/ampa/site-shell'
import { ProductDetail } from '@/components/ampa/product-detail'
import { formatPrice } from '@/lib/products'
import {
  getServerProduct,
  getServerProductSummaries,
  getServerSettings,
} from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ preview?: string }>
}): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const isPreview = query.preview === '1'
  const product = await getServerProduct(slug, { includeDraft: isPreview })
  if (!product) return { title: 'Pièce introuvable' }
  return {
    title: isPreview ? `[Aperçu] ${product.name}` : product.name,
    description: `${product.name} (${product.reference}) chez AMPA Boutique à Dakar. ${product.price !== null ? `À partir de ${formatPrice(product.price)}` : 'Prix sur demande'}. Commande sur WhatsApp.`,
    robots: isPreview ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${product.name} | AMPA Boutique Dakar`,
      description: product.description,
      images: [product.image],
    },
  }
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ from?: string; coloris?: string; taille?: string; preview?: string }>
}) {
  const [{ slug }, query, allSummaries, settings] = await Promise.all([
    params,
    searchParams,
    getServerProductSummaries(),
    getServerSettings(),
  ])
  const isPreview = query.preview === '1'
  const product = await getServerProduct(slug, { includeDraft: isPreview })
  if (!product) notFound()

  const hydratedProduct = {
    ...product,
    onOrderDelay: product.onOrderDelay || settings.onOrderDelay || '10 à 15 jours',
  }

  const relatedProducts = allSummaries
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => (a.category === product.category ? -1 : 1))
    .slice(0, 3)

  const jsonLd = !isPreview
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: hydratedProduct.name,
        sku: hydratedProduct.reference,
        description: hydratedProduct.description,
        image: hydratedProduct.colors.map((c) => c.image || hydratedProduct.image),
        brand: {
          '@type': 'Brand',
          name: 'AMPA Boutique Dakar',
        },
        offers:
          hydratedProduct.price !== null
            ? {
                '@type': 'Offer',
                priceCurrency: 'XOF',
                price: hydratedProduct.price,
                availability:
                  hydratedProduct.availability === 'available'
                    ? 'https://schema.org/InStock'
                    : 'https://schema.org/PreOrder',
              }
            : undefined,
      }
    : null

  return (
    <Shell>
      {isPreview && (
        <div className="admin-preview-ribbon" role="status">
          <span>
            Mode prévisualisation ({hydratedProduct.status === 'draft' ? 'Brouillon' : hydratedProduct.status === 'archived' ? 'Archivé' : 'Publié'}) — invisible aux clients tant que non publié.
          </span>
          <Link href="/admin">← Retour à l&apos;administration</Link>
        </div>
      )}
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductDetail
        product={hydratedProduct}
        from={query.from}
        initialColorKey={query.coloris}
        initialSize={query.taille}
        relatedProducts={relatedProducts}
      />
    </Shell>
  )
}
