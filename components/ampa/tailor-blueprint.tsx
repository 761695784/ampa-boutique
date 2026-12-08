'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Ruler, Scissors } from 'lucide-react'

const MEASURE_STEPS = [
  {
    n: '01',
    zone: 'chest' as const,
    title: 'Tour de poitrine',
    metric: 'Poitrine ÷ 2 = Taille EU',
    text: 'Passez le mètre ruban sous les bras et autour de la partie la plus large du torse, sans serrer. Divisez la mesure par 2 pour obtenir votre repère européen (ex. 100 cm → Taille 50).',
  },
  {
    n: '02',
    zone: 'waist' as const,
    title: 'Tour de taille & Pattes Gurkha',
    metric: 'Ajustement +/– 4 cm',
    text: 'Mesurez autour de votre taille naturelle là où repose le pantalon. Nos pantalons Super 200’s sont équipés de pattes de serrage latérales réglables pour une tenue sans ceinture.',
  },
  {
    n: '03',
    zone: 'shoulders' as const,
    title: 'Carrure d’épaules',
    metric: 'Ligne structurée',
    text: 'Mesurez dans le dos d’une pointe d’épaule à l’autre. Indispensable pour un tombé net sur nos costumes croisés « Le Diplomate » et nos manteaux portés sur veste.',
  },
  {
    n: '04',
    zone: 'inseam' as const,
    title: 'Longueur de jambe & Ourlet 30 min',
    metric: 'Retouche express Dakar',
    text: 'Nos pantalons sont livrés avec une réserve de tissu non ourlée. Notre maître tailleur partenaire près du showroom ajuste la cassure exacte sur vos souliers en 30 minutes.',
  },
]

export function TailorBlueprint({ retour }: { retour?: string }) {
  const [activeZone, setActiveZone] = useState<'chest' | 'waist' | 'shoulders' | 'inseam'>('chest')

  return (
    <section className="tailor-guide-blueprint">
      <div className="tailor-guide-head">
        <div>
          <span className="concierge-kicker">SAVOIR-FAIRE MAÎTRE TAILLEUR</span>
          <h2>Comment prendre vos mesures chez vous</h2>
        </div>
        <p>
          Touchez ou survolez chaque repère pour visualiser précisément où placer le mètre ruban.
        </p>
      </div>

      <div className="tailor-blueprint-grid">
        {/* Left: Interactive SVG Silhouette with Live Gold Measurement Line */}
        <div className="tailor-silhouette-stage">
          <div className="tailor-silhouette-card">
            <span className="tailor-silhouette-tag">
              <Ruler size={13} /> REPÈRE ACTIF :{' '}
              {MEASURE_STEPS.find((s) => s.zone === activeZone)?.title.toUpperCase()}
            </span>

            <svg viewBox="0 0 220 340" className="tailor-blueprint-svg" aria-hidden="true">
              {/* Subtle Architectural Grid */}
              <defs>
                <pattern id="tailorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="rgba(212,168,83,0.12)"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>
              <rect x="0" y="0" width="220" height="340" fill="url(#tailorGrid)" rx="16" />

              {/* Masculine Tailored Silhouette */}
              <circle cx="110" cy="40" r="18" fill="rgba(255,255,255,0.16)" stroke="rgba(212,168,83,0.45)" strokeWidth="1.2" />
              <path
                d="M72 78 C72 64, 148 64, 148 78 L162 178 L145 182 L138 118 L135 315 L116 315 L110 205 L104 315 L85 315 L82 118 L75 182 L58 178 Z"
                fill="rgba(255,255,255,0.12)"
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="1.4"
              />

              {/* 03 Shoulders Line */}
              <g className={activeZone === 'shoulders' ? 'zone-line is-active' : 'zone-line'}>
                <line x1="68" y1="74" x2="152" y2="74" strokeWidth={activeZone === 'shoulders' ? 3 : 1.4} strokeDasharray="5 3" />
                <circle cx="68" cy="74" r={activeZone === 'shoulders' ? 5 : 3} />
                <circle cx="152" cy="74" r={activeZone === 'shoulders' ? 5 : 3} />
              </g>

              {/* 01 Chest Line */}
              <g className={activeZone === 'chest' ? 'zone-line is-active' : 'zone-line'}>
                <line x1="76" y1="112" x2="144" y2="112" strokeWidth={activeZone === 'chest' ? 3 : 1.4} />
                <circle cx="76" cy="112" r={activeZone === 'chest' ? 5 : 3} />
                <circle cx="144" cy="112" r={activeZone === 'chest' ? 5 : 3} />
              </g>

              {/* 02 Waist Line */}
              <g className={activeZone === 'waist' ? 'zone-line is-active' : 'zone-line'}>
                <line x1="82" y1="164" x2="138" y2="164" strokeWidth={activeZone === 'waist' ? 3 : 1.4} />
                <circle cx="82" cy="164" r={activeZone === 'waist' ? 5 : 3} />
                <circle cx="138" cy="164" r={activeZone === 'waist' ? 5 : 3} />
              </g>

              {/* 04 Inseam / Hem Vertical Line */}
              <g className={activeZone === 'inseam' ? 'zone-line is-active' : 'zone-line'}>
                <line x1="152" y1="166" x2="152" y2="314" strokeWidth={activeZone === 'inseam' ? 3 : 1.4} strokeDasharray="5 3" />
                <circle cx="152" cy="166" r={activeZone === 'inseam' ? 5 : 3} />
                <circle cx="152" cy="314" r={activeZone === 'inseam' ? 5 : 3} />
              </g>
            </svg>

            <div className="tailor-silhouette-caption">
              <Scissors size={14} />
              <span>
                Besoin d’une prise de mesures physique ? Notre salon à Dakar vous accueille du lundi au samedi.
              </span>
            </div>
          </div>
        </div>

        {/* Right: 4 Interactive Measurement Cards */}
        <div className="tailor-steps-stack">
          {MEASURE_STEPS.map((s) => {
            const isActive = activeZone === s.zone
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => setActiveZone(s.zone)}
                onMouseEnter={() => setActiveZone(s.zone)}
                className={`tailor-step-card ${isActive ? 'active' : ''}`}
              >
                <div className="tailor-step-top">
                  <span className="tailor-step-num">{s.n}</span>
                  <span className="tailor-step-metric">{s.metric}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </button>
            )
          })}

          <div className="tailor-bottom-cta-card">
            <div>
              <strong>Prêt à découvrir les modèles à votre taille ?</strong>
              <p>
                Votre taille enregistrée pré-sélectionne automatiquement votre coupe sur chaque fiche produit.
              </p>
            </div>
            <div className="tailor-bottom-btns">
              <Link href={retour || '/collections/costumes'} className="concierge-btn-gold">
                <span>{retour ? 'Retourner à ma pièce' : 'Explorer les costumes'}</span>
                <ArrowUpRight size={15} />
              </Link>
              <Link href="/contact#rendez-vous" className="tailor-rdv-link">
                Essayage privé au showroom ↗
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
