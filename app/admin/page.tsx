import type { Metadata } from 'next'
import { AdminDashboard } from '@/components/ampa/admin-dashboard'
import { getAdminCatalog } from '@/lib/catalog-server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Administration — AMPA Boutique',
  robots: { index: false, follow: false },
}

/**
 * Interface d'administration sur-mesure AMPA (mobile-first),
 * prête à se raccorder à la future API REST Laravel.
 */
export default async function AdminPage() {
  const { products, settings, mode } = await getAdminCatalog()
  return (
    <AdminDashboard
      initialAdminProducts={products}
      initialSettings={settings}
      storageMode={mode}
    />
  )
}
