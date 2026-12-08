'use client'

import React, { useState } from 'react'
import {
  Check,
  Ruler,
  Sparkles,
  Scissors,
  RotateCcw,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react'
import {
  computeRecommendedSuitSize,
  AMPA_WHATSAPP_DISPLAY,
  getWhatsAppUrl,
} from '@/lib/products'
import { useStore } from './store-context'
import { WhatsAppIcon } from './site-shell'

type MorphoId =
  | 'Mince'
  | 'Équilibrée'
  | 'Épaules larges'
  | 'Ventre marqué'
  | 'Forte carrure'
  | 'Très forte carrure'

const MORPHOLOGIES: { id: MorphoId; label: string; desc: string }[] = [
  { id: 'Mince', label: 'Mince', desc: 'Ligne élancée, taille fine' },
  { id: 'Équilibrée', label: 'Équilibrée', desc: 'Épaules & taille harmonieuses' },
  { id: 'Épaules larges', label: 'Épaules larges', desc: 'Carrure athlétique marquée' },
  { id: 'Ventre marqué', label: 'Ventre marqué', desc: 'Aisance au boutonnage' },
  { id: 'Forte carrure', label: 'Forte carrure', desc: 'Torse & épaules développés' },
  { id: 'Très forte carrure', label: 'Très forte carrure', desc: 'Stature large & ample' },
]

const EASE_ZONES = ['Épaules', 'Poitrine', 'Ventre', 'Bras', 'Taille du pantalon']
const SHIRT_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL']
const KNOWN_SIZES = ['unknown', '44', '46', '48', '50', '52', '54', '56', '58', '60']

const SIZE_CHART = [
  { size: '44', shirt: 'XS', chest: '86 – 89 cm', waist: '74 – 78 cm', weight: '52 – 60 kg' },
  { size: '46', shirt: 'S', chest: '90 – 93 cm', waist: '78 – 82 cm', weight: '60 – 68 kg' },
  { size: '48', shirt: 'M', chest: '94 – 97 cm', waist: '82 – 86 cm', weight: '68 – 76 kg' },
  { size: '50', shirt: 'L', chest: '98 – 101 cm', waist: '86 – 91 cm', weight: '76 – 85 kg' },
  { size: '52', shirt: 'XL', chest: '102 – 105 cm', waist: '92 – 96 cm', weight: '85 – 94 kg' },
  { size: '54', shirt: 'XL / 2XL', chest: '106 – 109 cm', waist: '97 – 102 cm', weight: '94 – 104 kg' },
  { size: '56', shirt: '2XL', chest: '110 – 114 cm', waist: '103 – 108 cm', weight: '104 – 114 kg' },
  { size: '58', shirt: '3XL', chest: '115 – 119 cm', waist: '109 – 114 cm', weight: '114 – 124 kg' },
  { size: '60', shirt: '3XL+', chest: '120 – 124 cm', waist: '115 – 120 cm', weight: '124 – 132 kg' },
  { size: '62', shirt: '4XL', chest: '125 – 130 cm', waist: '121 – 126 cm', weight: '132+ kg' },
]

function MorphoSilhouetteIcon({ id }: { id: MorphoId }) {
  const pathByMorpho: Record<MorphoId, string> = {
    Mince: 'M13 10 C13 8, 27 8, 27 10 L26 24 L25 36 L15 36 L14 24 Z',
    Équilibrée: 'M11 10 C11 7.5, 29 7.5, 29 10 L27 24 L26 36 L14 36 L13 24 Z',
    'Épaules larges': 'M8 10 C8 7, 32 7, 32 10 L27 24 L25 36 L15 36 L13 24 Z',
    'Ventre marqué': 'M11 10 C11 7.5, 29 7.5, 29 10 C31 18, 31 25, 28 36 L12 36 C9 25, 9 18, 11 10 Z',
    'Forte carrure': 'M8 10 C8 7, 32 7, 32 10 L30 24 L28 36 L12 36 L10 24 Z',
    'Très forte carrure': 'M6.5 10 C6.5 6.5, 33.5 6.5, 33.5 10 L32 25 L30 36 L10 36 L8 25 Z',
  }
  return (
    <svg viewBox="0 0 40 40" className="sa-morpho-svg" aria-hidden="true">
      <circle cx="20" cy="4.2" r="2.7" fill="currentColor" opacity="0.85" />
      <path d={pathByMorpho[id]} fill="currentColor" opacity="0.92" />
    </svg>
  )
}

export function SizeAssistant({
  onSelectSize,
  compact = false,
}: {
  onSelectSize?: (size: string) => void
  compact?: boolean
}) {
  const { sizeProfile, saveSizeProfile, clearSizeProfile } = useStore()

  const [tab, setTab] = useState<'morpho' | 'tailleur' | 'grille'>('morpho')
  const [knownSize, setKnownSize] = useState('unknown')
  const [heightCm, setHeightCm] = useState(sizeProfile?.heightCm ?? 178)
  const [weightKg, setWeightKg] = useState(sizeProfile?.weightKg ?? 78)
  const [shirtSize, setShirtSize] = useState(sizeProfile?.shirtSize ?? 'L')
  const [morphology, setMorphology] = useState<string>(sizeProfile?.morphology ?? 'Équilibrée')
  const [easeZone, setEaseZone] = useState(sizeProfile?.easeZone ?? 'Épaules')
  const [fitPreference, setFitPreference] = useState<'ajustee' | 'classique' | 'confort'>('classique')

  const [chestCm, setChestCm] = useState<string>(sizeProfile?.chestCm ? String(sizeProfile.chestCm) : '')
  const [waistCm, setWaistCm] = useState<string>(sizeProfile?.waistCm ? String(sizeProfile.waistCm) : '')
  const [shoulderCm, setShoulderCm] = useState<string>(
    sizeProfile?.shoulderCm ? String(sizeProfile.shoulderCm) : ''
  )
  const [inseamCm, setInseamCm] = useState<string>(sizeProfile?.inseamCm ? String(sizeProfile.inseamCm) : '')
  const [savedNotice, setSavedNotice] = useState(false)

  const result = computeRecommendedSuitSize({
    knownSize,
    heightCm,
    weightKg,
    shirtSize,
    morphology,
    easeZone,
    fitPreference,
    chestCm: tab === 'tailleur' && chestCm ? Number(chestCm) : undefined,
    waistCm: tab === 'tailleur' && waistCm ? Number(waistCm) : undefined,
  })

  const handleApplyAndSave = () => {
    saveSizeProfile({
      recommendedSize: result.recommendedSize,
      altSize: result.altSize,
      fitAdvice: result.fitAdvice,
      confidence: result.confidence,
      heightCm,
      weightKg,
      shirtSize,
      morphology,
      easeZone,
      chestCm: chestCm ? Number(chestCm) : undefined,
      waistCm: waistCm ? Number(waistCm) : undefined,
      shoulderCm: shoulderCm ? Number(shoulderCm) : undefined,
      inseamCm: inseamCm ? Number(inseamCm) : undefined,
      updatedAt: new Date().toISOString(),
    })
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 3500)
    if (onSelectSize) {
      onSelectSize(result.recommendedSize)
    }
  }

  const waMorphoMessage = `Bonjour AMPA Boutique Dakar (${AMPA_WHATSAPP_DISPLAY}),\nVoici mon passeport de coupe :\n• Taille conseillée : *${result.recommendedSize}*${result.altSize ? ` (alternative ${result.altSize})` : ''}\n• Stature : ${heightCm} cm / ${weightKg} kg\n• Chemise habituelle : ${shirtSize}\n• Morphologie : ${morphology} (Aisance : ${easeZone})\n• Tombé souhaité : ${fitPreference}${chestCm ? `\n• Tour de poitrine : ${chestCm} cm` : ''}${waistCm ? `\n• Tour de taille : ${waistCm} cm` : ''}${inseamCm ? `\n• Longueur pantalon : ${inseamCm} cm` : ''}\nPouvez-vous me confirmer la coupe idéale ?`
  const waHref = getWhatsAppUrl(waMorphoMessage)

  const heightPct = ((heightCm - 158) / (205 - 158)) * 100
  const weightPct = ((weightKg - 50) / (135 - 50)) * 100
  const ringCircumference = 2 * Math.PI * 22
  const ringDashOffset = ringCircumference * (1 - result.confidence / 100)

  return (
    <div className={`sa-couture-shell ${compact ? 'is-compact' : ''}`}>
      {/* Refined Segmented Pill Bar */}
      <div className="sa-couture-top">
        <div className="sa-couture-tabs" role="tablist" aria-label="Méthode de calcul">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'morpho'}
            className={tab === 'morpho' ? 'active' : ''}
            onClick={() => setTab('morpho')}
          >
            <Sparkles size={14} />
            <span>Morphologie</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tailleur'}
            className={tab === 'tailleur' ? 'active' : ''}
            onClick={() => setTab('tailleur')}
          >
            <Scissors size={14} />
            <span>Mesures (cm)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'grille'}
            className={tab === 'grille' ? 'active' : ''}
            onClick={() => setTab('grille')}
          >
            <Ruler size={14} />
            <span>Grille 44–62</span>
          </button>
        </div>

        <span className="sa-couture-badge">
          <ShieldCheck size={13} /> Calibration Maison AMPA
        </span>
      </div>

      <div className={`sa-couture-grid ${compact ? 'is-compact' : ''}`}>
        {/* Left Atelier Controls */}
        <div className="sa-couture-controls">
          {tab === 'morpho' && (
            <>
              {/* Stature & Weight Tactile Sliders */}
              <div className="sa-couture-sliders">
                <div className="sa-couture-slider-card">
                  <div className="sa-couture-slider-head">
                    <span>Votre stature</span>
                    <strong>
                      {heightCm} <small>cm</small>
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={158}
                    max={205}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="sa-couture-range"
                    style={{ '--pct': `${heightPct}%` } as React.CSSProperties}
                  />
                  <div className="sa-couture-ruler-ticks" aria-hidden="true">
                    <span>158</span>
                    <span>170</span>
                    <span>180</span>
                    <span>192</span>
                    <span>205</span>
                  </div>
                </div>

                <div className="sa-couture-slider-card">
                  <div className="sa-couture-slider-head">
                    <span>Votre poids</span>
                    <strong>
                      {weightKg} <small>kg</small>
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={135}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="sa-couture-range"
                    style={{ '--pct': `${weightPct}%` } as React.CSSProperties}
                  />
                  <div className="sa-couture-ruler-ticks" aria-hidden="true">
                    <span>50</span>
                    <span>70</span>
                    <span>90</span>
                    <span>110</span>
                    <span>135</span>
                  </div>
                </div>
              </div>

              {/* Visual Silhouette Selector */}
              <div className="sa-couture-block">
                <label className="sa-couture-label">Votre silhouette</label>
                <div className="sa-couture-morpho-grid">
                  {MORPHOLOGIES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMorphology(m.id)}
                      className={`sa-couture-morpho-card ${morphology === m.id ? 'active' : ''}`}
                    >
                      <span className="sa-morpho-icon-wrap">
                        <MorphoSilhouetteIcon id={m.id} />
                      </span>
                      <div className="sa-morpho-copy">
                        <strong>{m.label}</strong>
                        <small>{m.desc}</small>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Shirt Size + Fit Preference */}
              <div className="sa-couture-split">
                <div className="sa-couture-block">
                  <label className="sa-couture-label">Chemise habituelle</label>
                  <div className="sa-couture-pills">
                    {SHIRT_SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setShirtSize(s)}
                        className={`sa-couture-pill ${shirtSize === s ? 'active' : ''}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sa-couture-block">
                  <label className="sa-couture-label">Tombé souhaité</label>
                  <div className="sa-couture-pills">
                    {[
                      { id: 'ajustee', label: 'Ajusté' },
                      { id: 'classique', label: 'Classique' },
                      { id: 'confort', label: 'Confort' },
                    ].map((fp) => (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => setFitPreference(fp.id as typeof fitPreference)}
                        className={`sa-couture-pill ${fitPreference === fp.id ? 'active' : ''}`}
                      >
                        {fp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Ease Zone & Known Suit Size */}
              <div className="sa-couture-split">
                <div className="sa-couture-block">
                  <label className="sa-couture-label">Zone d&apos;aisance prioritaire</label>
                  <div className="sa-couture-pills">
                    {EASE_ZONES.map((z) => (
                      <button
                        key={z}
                        type="button"
                        onClick={() => setEaseZone(z)}
                        className={`sa-couture-pill ${easeZone === z ? 'active' : ''}`}
                      >
                        {z}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sa-couture-block">
                  <label className="sa-couture-label">Taille costume habituelle (optionnel)</label>
                  <div className="sa-couture-pills">
                    {KNOWN_SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setKnownSize(s)}
                        className={`sa-couture-pill ${knownSize === s ? 'active' : ''}`}
                      >
                        {s === 'unknown' ? 'Aucune' : s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'tailleur' && (
            <div className="sa-couture-tailor">
              <p className="sa-couture-tailor-lead">
                Saisissez vos mesures au mètre ruban en centimètres pour un calcul tailleur exact (et préparer l&apos;ourlet express en 30 min).
              </p>
              <div className="sa-couture-inputs-grid">
                <label className="sa-couture-input-card">
                  <span>Tour de poitrine</span>
                  <div className="sa-unit-input">
                    <input
                      type="number"
                      placeholder="100"
                      min={80}
                      max={140}
                      value={chestCm}
                      onChange={(e) => setChestCm(e.target.value)}
                    />
                    <em>cm</em>
                  </div>
                  <small>Sous les bras, au plus fort du torse</small>
                </label>

                <label className="sa-couture-input-card">
                  <span>Tour de taille naturelle</span>
                  <div className="sa-unit-input">
                    <input
                      type="number"
                      placeholder="88"
                      min={65}
                      max={135}
                      value={waistCm}
                      onChange={(e) => setWaistCm(e.target.value)}
                    />
                    <em>cm</em>
                  </div>
                  <small>Au niveau de port du pantalon</small>
                </label>

                <label className="sa-couture-input-card">
                  <span>Carrure d&apos;épaules</span>
                  <div className="sa-unit-input">
                    <input
                      type="number"
                      placeholder="46"
                      min={38}
                      max={60}
                      value={shoulderCm}
                      onChange={(e) => setShoulderCm(e.target.value)}
                    />
                    <em>cm</em>
                  </div>
                  <small>D&apos;une pointe d&apos;épaule à l&apos;autre</small>
                </label>

                <label className="sa-couture-input-card">
                  <span>Longueur pantalon / ourlet</span>
                  <div className="sa-unit-input">
                    <input
                      type="number"
                      placeholder="102"
                      min={70}
                      max={120}
                      value={inseamCm}
                      onChange={(e) => setInseamCm(e.target.value)}
                    />
                    <em>cm</em>
                  </div>
                  <small>Transmise à notre maître tailleur</small>
                </label>
              </div>
            </div>
          )}

          {tab === 'grille' && (
            <div className="sa-couture-table-wrap">
              <table className="sa-couture-table">
                <thead>
                  <tr>
                    <th>Taille EU</th>
                    <th>Chemise</th>
                    <th>Poitrine</th>
                    <th>Taille</th>
                    <th>Poids</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART.map((row) => {
                    const isMine = row.size === result.recommendedSize
                    return (
                      <tr key={row.size} className={isMine ? 'is-mine' : ''}>
                        <td>
                          <strong>{row.size}</strong>
                          {isMine && <span className="sa-mine-tag">Conseillée</span>}
                        </td>
                        <td>{row.shirt}</td>
                        <td>{row.chest}</td>
                        <td>{row.waist}</td>
                        <td>{row.weight}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Sovereign Emerald Passeport de Coupe Card */}
        <aside className="sa-passport-card">
          <div className="sa-passport-inner">
            <div className="sa-passport-head">
              <div>
                <span className="sa-passport-kicker">PASSEPORT DE COUPE</span>
                <small>
                  {heightCm} cm · {weightKg} kg · Chemise {shirtSize}
                </small>
              </div>

              {/* Animated Precision Ring */}
              <div className="sa-precision-ring" title={`${result.confidence}% de précision`}>
                <svg viewBox="0 0 54 54">
                  <circle cx="27" cy="27" r="22" className="ring-track" />
                  <circle
                    cx="27"
                    cy="27"
                    r="22"
                    className="ring-fill"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringDashOffset}
                  />
                </svg>
                <span>{result.confidence}%</span>
              </div>
            </div>

            {/* Hero Size Display */}
            <div className="sa-passport-size-stage">
              <div className="sa-passport-main-size">
                <small>TAILLE CONSEILLÉE</small>
                <div className="sa-passport-numeral">{result.recommendedSize}</div>
              </div>

              {result.altSize && (
                <div className="sa-passport-alt">
                  <small>Alternative confort</small>
                  <strong>Taille {result.altSize}</strong>
                </div>
              )}
            </div>

            <p className="sa-passport-advice">{result.fitAdvice}</p>

            {/* Live Coat Length Tip */}
            <div className="sa-passport-info-box gold">
              <Ruler size={15} />
              <p>
                <strong>Repère manteau ({heightCm} cm) :</strong>{' '}
                {heightCm >= 186
                  ? 'un manteau 102 cm tombera juste au-dessus du genou (idéal sur veste).'
                  : heightCm <= 172
                    ? 'privilégiez une coupe mi-cuisse (~88 cm) ou genou (~100 cm) pour élancer la ligne.'
                    : 'longueur tailleur classique au genou (~102 cm), équilibrée sur costume.'}
              </p>
            </div>

            {/* Express Tailor Note */}
            <div className="sa-passport-info-box">
              <Scissors size={15} />
              <p>
                <strong>Pantalon livré sans ourlet :</strong> pattes de serrage +/– 4 cm et retouche maître tailleur en <strong>30 min</strong> avant livraison à Dakar.
              </p>
            </div>

            <div className="sa-passport-actions">
              <button
                type="button"
                className="sa-passport-primary-btn"
                onClick={handleApplyAndSave}
              >
                <Check size={16} />
                <span>
                  {savedNotice
                    ? `Taille ${result.recommendedSize} mémorisée !`
                    : `Enregistrer ma taille (${result.recommendedSize})`}
                </span>
              </button>

              <a href={waHref} target="_blank" rel="noreferrer" className="sa-passport-wa-btn">
                <WhatsAppIcon size={16} />
                <span>Confirmer avec un tailleur</span>
                <ArrowUpRight size={14} />
              </a>

              {sizeProfile && (
                <button
                  type="button"
                  className="sa-passport-reset-btn"
                  onClick={clearSizeProfile}
                >
                  <RotateCcw size={13} />
                  <span>Réinitialiser mon profil</span>
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
