import type { Metadata } from 'next'
import { Shell } from '@/components/ampa/site-shell'
import { ContactExperience } from '@/components/ampa/contact-experience'

export const metadata: Metadata = {
  title: 'Conciergerie, Showroom Dakar, Suivi & Sur-Mesure',
  description:
    'Prenez rendez-vous au showroom AMPA Boutique à Dakar, suivez votre commande et votre retouche ourlet 30 min, simulez un devis Corporate ou Mariage, ou créez une Carte Cadeau digitale.',
}

export default function ContactPage() {
  return (
    <Shell>
      <main className="concierge-page">
        <ContactExperience />
      </main>
    </Shell>
  )
}
