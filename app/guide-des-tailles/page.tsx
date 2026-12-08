import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Ruler, Scissors, Sparkles } from 'lucide-react'
import { Shell } from '@/components/ampa/site-shell'
import { SizeAssistant } from '@/components/ampa/size-assistant'
import { TailorBlueprint } from '@/components/ampa/tailor-blueprint'

export const metadata: Metadata = {
  title: 'Atelier de Mesures & Assistant de Taille Morphologique',
  description:
    'Trouvez votre taille exacte de costume ou de manteau (44 à 62) en 30 secondes grâce à l’Assistant Morphologique AMPA Boutique Dakar.',
}

export default async function SizeGuide({
  searchParams,
}: {
  searchParams: Promise<{ retour?: string }>
}) {
  const { retour } = await searchParams

  return (
    <Shell>
      <main className="tailor-guide-page">
        {/* 1. Deep Emerald Sartorial Atelier Hero */}
        <section className="tailor-guide-hero">
          <div className="concierge-hero-grid-bg" aria-hidden="true" />
          <div className="tailor-guide-hero-inner">
            <div className="tailor-guide-hero-copy">
              {retour && (
                <Link href={retour} className="tailor-back-pill">
                  <ArrowLeft size={14} />
                  <span>Retourner à ma pièce sélectionnée</span>
                </Link>
              )}

              <span className="concierge-kicker light">
                ATELIER DE MESURES · MAISON AMPA DAKAR
              </span>

              <h1>
                L&apos;Atelier de Mesures.
                <em>Votre taille exacte en 30 secondes.</em>
              </h1>

              <p>
                Calculez votre taille européenne de costume et de manteau (de 44 à 62) selon votre stature, votre poids et votre silhouette — ou saisissez vos mesures au mètre ruban.
              </p>
            </div>

            <aside className="tailor-hero-guarantees">
              <div className="tailor-guarantee-item">
                <Sparkles size={18} />
                <div>
                  <strong>Précision morphologique 95 %</strong>
                  <span>Pré-sélectionne automatiquement votre taille sur toute la boutique.</span>
                </div>
              </div>
              <div className="tailor-guarantee-item">
                <Ruler size={18} />
                <div>
                  <strong>Pattes de serrage +/– 4 cm</strong>
                  <span>Nos pantalons s’ajustent à la ceinture sans retouche complexe.</span>
                </div>
              </div>
              <div className="tailor-guarantee-item">
                <Scissors size={18} />
                <div>
                  <strong>Ourlet Maître Tailleur · 30 min</strong>
                  <span>Ajusté à votre longueur exacte avant livraison express à Dakar.</span>
                </div>
              </div>
              <div className="tailor-guarantee-item">
                <CheckCircle2 size={18} />
                <div>
                  <strong>Manteaux calibrés à votre stature</strong>
                  <span>Votre hauteur ajuste aussi le repère visuel de longueur sur chaque manteau.</span>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* 2. Interactive Size Assistant */}
        <section className="tailor-guide-workspace">
          <SizeAssistant />
        </section>

        {/* 3. Interactive Silhouette Blueprint & Measuring Steps */}
        <TailorBlueprint retour={retour} />
      </main>
    </Shell>
  )
}
