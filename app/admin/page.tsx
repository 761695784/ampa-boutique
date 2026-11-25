import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AdminDashboard } from '@/components/ampa/admin-dashboard'

export const metadata: Metadata = {
  title: 'Administration — AMPA Boutique',
  robots: { index: false, follow: false },
}

/**
 * En production, l'administration est le back-office Filament (Laravel), protégé par connexion.
 * La maquette AdminDashboard (données dans le navigateur) ne reste accessible qu'en développement,
 * quand AMPA_ADMIN_URL n'est pas défini.
 */
export default function AdminPage() {
  const adminUrl = process.env.AMPA_ADMIN_URL
  if (adminUrl) redirect(adminUrl)
  if (process.env.NODE_ENV === 'production') redirect('/')
  return <AdminDashboard />
}
