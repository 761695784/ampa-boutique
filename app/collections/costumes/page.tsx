import type { Metadata } from 'next'
import Link from 'next/link'
import { Shell } from '@/components/ampa/site-shell'
import { CollectionGrid } from '@/components/ampa/collection-grid'
import { getServerCollection } from '@/lib/catalog-server'

export const metadata: Metadata = {
  title: "Costumes Croisés, 2 & 3 Pièces Super 200's & Smokings à Dakar",
  description:
    "Explorez la collection de costumes croisés « Le Diplomate », ensembles 2 et 3 pièces VIP en laine Super 200's et smokings de cérémonie chez AMPA Boutique à Dakar.",
}

export const dynamic = 'force-dynamic'

export default async function CostumesPage({
  searchParams,
}: {
  searchParams: Promise<{ couleur?: string; taille?: string; coupe?: string }>
}) {
  const [products, filters] = await Promise.all([getServerCollection('costumes'), searchParams])

  const isSmokingsView = filters.coupe === 'smokings-gala'

  return (
    <Shell>
      <main className="category-page">
        <div className="breadcrumbs">
          <Link href="/">Accueil</Link>
          <span>/</span>
          <span>{isSmokingsView ? 'Smokings & Gala' : 'Costumes & Cérémonie'}</span>
        </div>

        <header className="category-title">
          <div>
            <p className="eyebrow">
              {isSmokingsView
                ? 'MARIAGES, GALAS & SOIRÉES D’APPARAT'
                : "LE VESTIAIRE SARTORIAL · SUPER 200'S"}
            </p>
            <h1>{isSmokingsView ? 'Smokings & Gala' : 'Costumes & Cérémonie'}</h1>
          </div>
          <p>
            {isSmokingsView
              ? 'Smokings à revers châle en satin de soie, vestes dinner ivoire et tenues de marié confectionnés pour vos grandes réceptions à Dakar, avec ourlet express en 30 min.'
              : 'Du célèbre costume croisé « Le Diplomate » aux coupes droites « Le Sénateur », cols Mao et ensembles 2 & 3 pièces VIP. Livrés avec réserve d’ourlet et retouche express 30 min à Dakar.'}
          </p>
        </header>

        <CollectionGrid
          products={products}
          initialColor={filters.couleur}
          initialSize={filters.taille}
          initialCut={filters.coupe}
        />
      </main>
    </Shell>
  )
}
