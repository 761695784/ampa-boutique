'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Sparkles,
  ShoppingBag,
  MessageCircle,
  Scissors,
  Truck,
  ShieldCheck,
  Check,
  Heart,
  Ruler,
  Camera,
  ChevronLeft,
  ChevronRight,
  Columns2,
  ZoomIn,
  X,
} from 'lucide-react'
import type { CoatLengthCode, Product } from '@/lib/products'
import { formatPrice, AMPA_WHATSAPP_DISPLAY, getWhatsAppUrl } from '@/lib/products'
import { buildProductViews } from '@/lib/gallery-views'
import {
  availabilityLabel,
  colorKey,
  findVariant,
  isOrderable,
  lowestPrice,
  mainFormula,
  orderableFormulas,
  sizeOptions,
} from '@/lib/catalog'
import { useStore } from './store-context'
import { ProductCard } from './product-card'
import { VirtualTryOn } from './virtual-tryon'

const COAT_LENGTH_META: Record<
  CoatLengthCode,
  { label: string; defaultCm: number; stopPercent: number; summary: string }
> = {
  'mi-cuisse': {
    label: 'Longueur Mi-cuisse',
    defaultCm: 88,
    stopPercent: 54,
    summary: 'Coupe urbaine dynamique qui couvre la veste de costume tout en gardant une grande liberté de pas.',
  },
  genou: {
    label: 'Longueur Au genou',
    defaultCm: 102,
    stopPercent: 68,
    summary: 'Proportion sartoriale classique : protège intégralement le costume avec une allure statutaire.',
  },
  'sous-genou': {
    label: 'Longueur Sous le genou',
    defaultCm: 114,
    stopPercent: 78,
    summary: 'Tombé long d’exception façon grand manteau d’apparat et voyages internationaux.',
  },
}

function CoatLengthVisualizer({
  coatLength = 'genou',
  backLengthCm,
  clientHeightCm,
}: {
  coatLength?: CoatLengthCode
  backLengthCm?: number
  clientHeightCm?: number
}) {
  const [simHeight, setSimHeight] = useState<number>(clientHeightCm || 178)
  useEffect(() => {
    if (clientHeightCm) setSimHeight(clientHeightCm)
  }, [clientHeightCm])

  const meta = COAT_LENGTH_META[coatLength] ?? COAT_LENGTH_META.genou
  const lengthCm = backLengthCm || meta.defaultCm
  // Plus la stature est grande, plus le manteau remonte légèrement sur la jambe.
  const heightShift = Math.round(((178 - simHeight) / 10) * 3.5)
  const hemPercent = Math.max(46, Math.min(84, meta.stopPercent + heightShift))

  const tailoredNote =
    simHeight >= 186
      ? `Sur ${simHeight} cm, ce manteau (${lengthCm} cm) tombe élégamment juste au-dessus du genou.`
      : simHeight <= 172
        ? `Sur ${simHeight} cm, ce manteau (${lengthCm} cm) couvre généreusement le genou pour une silhouette élancée.`
        : `Sur ${simHeight} cm, ce manteau (${lengthCm} cm) offre le tombé tailleur classique à hauteur du genou.`

  return (
    <div className="coat-length-card">
      <div className="coat-length-head">
        <div>
          <span className="eyebrow">REPÈRE DE LONGUEUR &amp; TOMBÉ</span>
          <strong>
            {meta.label} · ~{lengthCm} cm (dos)
          </strong>
        </div>
        <div className="coat-height-pills" role="group" aria-label="Simuler selon votre stature">
          {[170, 178, 186].map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setSimHeight(h)}
              className={simHeight === h ? 'active' : ''}
            >
              {h} cm
            </button>
          ))}
        </div>
      </div>

      <div className="coat-length-body">
        {/* Schéma silhouette gradué */}
        <div className="coat-silhouette-diagram" aria-hidden="true">
          <svg viewBox="0 0 110 200" className="coat-svg">
            {/* Silhouette masculine minimaliste */}
            <circle cx="55" cy="20" r="11" fill="#d9dfd9" />
            <path
              d="M36 40 C36 34, 74 34, 74 40 L80 96 L72 98 L68 62 L66 188 L57 188 L55 124 L53 188 L44 188 L42 62 L38 98 L30 96 Z"
              fill="#dfe5df"
            />
            {/* Zone couverte par le manteau */}
            <rect
              x="33"
              y="36"
              width="44"
              height={Math.round((hemPercent / 100) * 150)}
              rx="8"
              fill="rgba(14, 41, 30, 0.82)"
            />
            {/* Ligne de repère d'ourlet dorée */}
            <line
              x1="12"
              y1={36 + Math.round((hemPercent / 100) * 150)}
              x2="98"
              y2={36 + Math.round((hemPercent / 100) * 150)}
              stroke="#d4a853"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          </svg>
        </div>

        <div className="coat-length-scale">
          <div className="coat-markers-list">
            <div className={`coat-marker-row ${coatLength === 'mi-cuisse' ? 'active' : ''}`}>
              <span>Mi-cuisse</span>
              <small>~86–90 cm</small>
            </div>
            <div className={`coat-marker-row ${coatLength === 'genou' ? 'active' : ''}`}>
              <span>Hauteur genou</span>
              <small>~98–104 cm</small>
            </div>
            <div className={`coat-marker-row ${coatLength === 'sous-genou' ? 'active' : ''}`}>
              <span>Sous le genou</span>
              <small>~110–118 cm</small>
            </div>
          </div>
          <p className="coat-length-note">{tailoredNote}</p>
          <p className="coat-length-sub">{meta.summary}</p>
        </div>
      </div>
    </div>
  )
}

export function ProductDetail({
  product,
  from,
  initialColorKey,
  initialSize,
  relatedProducts = [],
}: {
  product: Product
  from?: string
  initialColorKey?: string
  initialSize?: string
  relatedProducts?: Product[]
}) {
  const { addToCart, sizeProfile, setSizeModalOpen, wishlist, toggleWishlist, allProducts } = useStore()

  const resolvedInitialColorIdx = useMemo(() => {
    if (!initialColorKey) return 0
    const idx = product.colors.findIndex(
      (c) => colorKey(c) === initialColorKey || c.name.toLowerCase() === initialColorKey.toLowerCase()
    )
    return idx >= 0 ? idx : 0
  }, [product.colors, initialColorKey])

  const [colorIndex, setColorIndex] = useState(resolvedInitialColorIdx)
  const [viewIndex, setViewIndex] = useState(0)
  const detailTrackRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState(initialSize || '')

  // Loupe interactive tissu ×2.2
  const [loupeActive, setLoupeActive] = useState(false)
  const [loupePos, setLoupePos] = useState({ x: 50, y: 38 })

  // Comparateur 2 coloris sans perdre la taille choisie
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareSecondIdx, setCompareSecondIdx] = useState(() =>
    product.colors.length > 1 ? (resolvedInitialColorIdx === 0 ? 1 : 0) : 0
  )

  const color = product.colors[colorIndex] ?? product.colors[0]
  const views = useMemo(() => buildProductViews(product, color), [product, color])
  const colorId = colorKey(color)
  const availableFormulas = orderableFormulas(product, colorId)
  const defaultFormulaId = mainFormula(product)?.id ?? availableFormulas[0]?.id ?? ''
  const [selectedFormulaId, setSelectedFormulaId] = useState(defaultFormulaId)
  const [hemRequested, setHemRequested] = useState(false)
  const [hemLengthCm, setHemLengthCm] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [showInlineTryOn, setShowInlineTryOn] = useState(false)
  const [copied, setCopied] = useState(false)
  const [pageUrl, setPageUrl] = useState(product.url ?? '')

  // Si la formule choisie n'existe pas pour ce coloris, on revient sur la première disponible.
  const activeFormula =
    availableFormulas.find((f) => f.id === selectedFormulaId) ??
    availableFormulas.find((f) => f.id === defaultFormulaId) ??
    availableFormulas[0]
  const formulaId = activeFormula?.id ?? ''
  const sizes = sizeOptions(product, colorId, formulaId)
  const variant = size ? findVariant(product, colorId, formulaId, size) : undefined
  const canOrder = isOrderable(variant)
  const startingPrice = lowestPrice(product, { color: colorId, formula: formulaId })

  useEffect(() => {
    if (!pageUrl) setPageUrl(window.location.origin + window.location.pathname)
  }, [pageUrl])

  useEffect(() => {
    const recommended = sizeProfile?.recommendedSize
    if (!size && recommended && sizes.some((o) => o.size === recommended && o.orderable)) {
      setSize(recommended)
    }
    if (!hemLengthCm && sizeProfile?.inseamCm) {
      setHemLengthCm(String(sizeProfile.inseamCm))
    }
  }, [sizeProfile, sizes, size, hemLengthCm])

  const image = color?.image ?? product.image
  const hemFee = hemRequested ? 3000 : 0
  const unitTotal = canOrder ? variant.price + hemFee : null
  const isWished = wishlist.includes(product.slug)
  const variantStatus = variant ? availabilityLabel(variant.availability, product.onOrderDelay) : null
  const isCoat = product.collectionTag === 'manteaux-blazers' || Boolean(product.coatLength)

  const message = [
    `Bonjour *AMPA Boutique* (${AMPA_WHATSAPP_DISPLAY}), je souhaite commander :`,
    `• Modèle : *${product.name}*`,
    `• Référence : ${product.reference}`,
    `• Coloris : ${color.name}`,
    `• Formule : ${activeFormula?.label ?? '—'}`,
    `• Taille : *${size || 'à préciser'}*`,
    `• Prix affiché : *${formatPrice(variant?.price ?? null) ?? 'à confirmer'}*`,
    `• Disponibilité : ${variantStatus ?? 'à confirmer'}`,
    ...(product.unhemmedNote !== false
      ? [
          hemRequested
            ? `• Retouche ourlet : Oui (${hemLengthCm ? `${hemLengthCm} cm` : 'à ajuster avec le tailleur'}, +${formatPrice(hemFee)})`
            : `• Ourlet : standard (livré avec réserve d'ourlet)`,
        ]
      : []),
    ...(unitTotal !== null && hemFee ? [`• Total estimé : *${formatPrice(unitTotal)}*`] : []),
    ...(pageUrl ? [`• Lien : ${pageUrl}`] : []),
  ].join('\n')

  const waLink = getWhatsAppUrl(message)

  const selectColor = (idx: number) => {
    setColorIndex(idx)
    setViewIndex(0)
    setLoupeActive(false)
    if (detailTrackRef.current) {
      detailTrackRef.current.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
    }
    if (compareSecondIdx === idx && product.colors.length > 1) {
      setCompareSecondIdx((idx + 1) % product.colors.length)
    }
    const next = product.colors[idx]
    if (!next) return
    const nextFormulas = orderableFormulas(product, colorKey(next))
    if (!nextFormulas.some((f) => f.id === formulaId)) {
      setSelectedFormulaId(nextFormulas[0]?.id ?? '')
    }
  }

  const goToDetailView = (nextIdx: number) => {
    const wrapped = (nextIdx + views.length) % views.length
    setViewIndex(wrapped)
    setLoupeActive(false)
    if (detailTrackRef.current) {
      detailTrackRef.current.scrollTo({
        left: wrapped * detailTrackRef.current.clientWidth,
        behavior: 'smooth',
      })
    }
  }

  const handleDetailScroll = () => {
    if (!detailTrackRef.current || detailTrackRef.current.clientWidth === 0) return
    const idx = Math.round(detailTrackRef.current.scrollLeft / detailTrackRef.current.clientWidth)
    if (idx !== viewIndex && idx >= 0 && idx < views.length) {
      setViewIndex(idx)
    }
  }

  const handleLoupePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!loupeActive) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100))
    setLoupePos({ x, y })
  }

  const handleAddToCart = () => {
    if (!canOrder || !activeFormula || unitTotal === null) return
    addToCart({
      slug: product.slug,
      name: product.name,
      reference: product.reference,
      image,
      colorName: color.name,
      colorHex: color.hex,
      size,
      formulaLabel: activeFormula.label,
      unitPrice: unitTotal,
      hemRequested,
      hemLengthCm: hemRequested ? hemLengthCm : undefined,
      quantity: 1,
    })
  }

  // Données calculées pour le comparateur 2 coloris (taille & formule verrouillées)
  const compareColorA = color
  const compareColorB =
    product.colors[compareSecondIdx] ?? product.colors.find((_, i) => i !== colorIndex) ?? color
  const compareVariantA = size ? findVariant(product, colorKey(compareColorA), formulaId, size) : undefined
  const compareVariantB = size ? findVariant(product, colorKey(compareColorB), formulaId, size) : undefined
  const compareFromA = lowestPrice(product, { color: colorKey(compareColorA), formula: formulaId })
  const compareFromB = lowestPrice(product, { color: colorKey(compareColorB), formula: formulaId })

  return (
    <main className="product-page">
      <div className="breadcrumbs">
        <Link href="/">Accueil</Link>
        <span>/</span>
        <Link href={from || `/collections/${product.category}`}>
          {product.collectionLabel || (product.category === 'costumes' ? 'Costumes' : 'Manteaux')}
        </Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <div className="product-layout">
        {/* Left: Scrollable Multi-Angle & Interactive Fabric Loupe Gallery */}
        <div className="product-gallery">
          <div
            className={`detail-image ${loupeActive ? 'loupe-active' : ''}`}
            onPointerMove={handleLoupePointer}
            onPointerDown={handleLoupePointer}
          >
            <div
              ref={detailTrackRef}
              className="detail-carousel-track"
              onScroll={handleDetailScroll}
            >
              {views.map((v, i) => {
                const useLoupe = loupeActive && i === viewIndex
                const scale = useLoupe ? 2.25 : v.scale
                const origin = useLoupe ? `${loupePos.x}% ${loupePos.y}%` : v.origin
                return (
                  <div key={v.id} className="detail-carousel-slide">
                    <div
                      className="zoom-frame-inner"
                      style={{
                        transform: scale > 1 ? `scale(${scale})` : undefined,
                        transformOrigin: origin,
                      }}
                    >
                      <Image
                        src={v.src}
                        alt={`${product.name} — ${color.name} (${v.label})`}
                        fill
                        priority={i === 0}
                        sizes="(max-width: 900px) 100vw, 55vw"
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {views.length > 1 && !loupeActive && (
              <>
                <button
                  type="button"
                  className="detail-carousel-arrow prev"
                  onClick={() => goToDetailView(viewIndex - 1)}
                  aria-label="Angle précédent"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  className="detail-carousel-arrow next"
                  onClick={() => goToDetailView(viewIndex + 1)}
                  aria-label="Angle suivant"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {/* Dedicated Clean Toolbar Below Photo (Never Covers Face or Suit) */}
          <div className="detail-gallery-bar">
            <div className="detail-gallery-bar-left">
              {product.badge && <span className="detail-badge-primary">{product.badge}</span>}
              <span className="detail-view-label">
                {loupeActive ? 'Loupe Tissu ×2.2 · Glissez sur le tissu' : views[viewIndex]?.label || product.fabric}
              </span>
            </div>

            <div className="detail-gallery-bar-right">
              <button
                type="button"
                onClick={() => setLoupeActive((v) => !v)}
                className={`detail-tool-pill ${loupeActive ? 'active' : ''}`}
                aria-pressed={loupeActive}
                title="Inspecter le tissage et les revers de près"
              >
                <ZoomIn size={14} />
                <span>{loupeActive ? 'Quitter' : 'Loupe tissu'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                className={`detail-wishlist-btn-inline ${isWished ? 'active' : ''}`}
                aria-label="Ajouter aux favoris"
              >
                <Heart size={16} fill={isWished ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* Angle & Detail Scroller Strip */}
          {views.length > 1 && (
            <div className="detail-angles-strip" role="tablist" aria-label="Angles et détails du vêtement">
              {views.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={viewIndex === idx}
                  onClick={() => goToDetailView(idx)}
                  className={`detail-angle-btn ${viewIndex === idx ? 'active' : ''}`}
                >
                  <div className="detail-angle-thumb">
                    <div
                      className="zoom-frame-inner"
                      style={{
                        transform: v.scale > 1 ? `scale(${v.scale})` : undefined,
                        transformOrigin: v.origin,
                      }}
                    >
                      <Image src={v.src} alt={v.label} fill sizes="80px" />
                    </div>
                  </div>
                  <span>{v.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Colorway Thumbnails */}
          {product.colors.length > 1 && (
            <div className="detail-thumbs-row">
              {product.colors.map((c, idx) => (
                <button
                  key={colorKey(c)}
                  type="button"
                  onClick={() => selectColor(idx)}
                  className={`detail-thumb-card ${colorIndex === idx ? 'active' : ''}`}
                >
                  <div className="detail-thumb-img">
                    <Image src={c.image || product.image} alt={c.name} fill sizes="100px" />
                  </div>
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          )}

          <p className="gallery-caption">
            <span>MAISON AMPA DAKAR · RÉF. {product.reference}</span>
            <span>COLORIS : {color.name.toUpperCase()}</span>
          </p>

          {/* Repère visuel de longueur pour les manteaux */}
          {isCoat && (
            <CoatLengthVisualizer
              coatLength={product.coatLength || 'genou'}
              backLengthCm={product.backLengthCm}
              clientHeightCm={sizeProfile?.heightCm}
            />
          )}

          {/* Virtual Try-On Banner right under the gallery */}
          {product.collectionTag !== 'chemises-accessoires' && (
            <div className="detail-tryon-callout">
              <div>
                <span className="eyebrow">CABINE D&apos;ESSAYAGE VIRTUEL</span>
                <strong>Cette pièce vous va-t-elle ? Testez-la sur votre photo.</strong>
                <p>
                  Importez votre portrait ou prenez un selfie pour visualiser « {product.name} » sur vous avant de commander.
                </p>
              </div>
              <div className="detail-tryon-btns">
                <button
                  type="button"
                  onClick={() => setShowInlineTryOn(!showInlineTryOn)}
                  className="tryon-trigger-btn"
                >
                  <Camera size={16} />
                  <span>{showInlineTryOn ? 'Fermer la cabine' : 'Essayer ici sur ma photo'}</span>
                </button>
                <Link
                  href={`/essayage-virtuel?modele=${encodeURIComponent(product.slug)}`}
                  className="tryon-full-link"
                >
                  Plein écran ↗
                </Link>
              </div>
            </div>
          )}

          {/* Editorial Highlights */}
          {product.highlights && product.highlights.length > 0 && (
            <div className="detail-highlights-box">
              <h3>Détails Tailleur &amp; Confection</h3>
              <ul>
                {product.highlights.map((h) => (
                  <li key={h}>
                    <Check size={15} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Product Configuration Panel */}
        <section className="product-panel">
          <p className="eyebrow">
            <span>{product.collectionLabel || 'LE VESTIAIRE AMPA'}</span>
            <span>RÉF. {product.reference}</span>
          </p>

          <h1>{product.name}</h1>
          {product.subtitle && <p className="detail-subtitle">{product.subtitle}</p>}

          <div className="detail-price-box">
            <strong className="detail-price">
              {canOrder
                ? formatPrice(variant.price)
                : startingPrice !== null
                  ? `dès ${formatPrice(startingPrice)}`
                  : 'Prix sur demande'}
            </strong>
            {variant ? (
              <span className={`detail-stock-badge ${variant.availability}`}>
                {variant.availability === 'in_stock' && <Check size={12} />} {variantStatus}
              </span>
            ) : (
              <span className="detail-stock-badge pending">Choisissez votre taille</span>
            )}
          </div>

          <p className="detail-description">{product.description}</p>

          {/* Color Selector + Side-by-Side Comparator */}
          <div className="selection-block">
            <div className="selection-title">
              <span>1. Nuance choisie</span>
              <div className="selection-title-actions">
                <strong>{color.name}</strong>
                {product.colors.length >= 2 && (
                  <button
                    type="button"
                    className={`inline-compare-btn ${compareOpen ? 'active' : ''}`}
                    onClick={() => setCompareOpen((v) => !v)}
                    aria-expanded={compareOpen}
                  >
                    <Columns2 size={13} />
                    <span>{compareOpen ? 'Fermer' : 'Comparer 2 coloris'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="color-options">
              {product.colors.map((option, i) => (
                <button
                  key={colorKey(option)}
                  type="button"
                  aria-label={`Choisir le coloris ${option.name}`}
                  aria-pressed={colorIndex === i}
                  onClick={() => selectColor(i)}
                  className={colorIndex === i ? 'selected' : ''}
                  style={{ '--swatch': option.hex } as React.CSSProperties}
                  title={option.name}
                />
              ))}
            </div>

            {/* Side-by-Side Color Comparator preserving selected Size & Formula */}
            {compareOpen && product.colors.length >= 2 && (
              <div className="color-compare-drawer" role="region" aria-label="Comparateur de deux coloris">
                <div className="color-compare-header">
                  <div>
                    <small>COMPARAISON CÔTE À CÔTE</small>
                    <strong>
                      {size
                        ? `Taille ${size} conservée · ${activeFormula?.label ?? ''}`
                        : 'Sélectionnez aussi votre taille ci-dessous pour comparer les stocks exacts'}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCompareOpen(false)}
                    aria-label="Fermer le comparateur"
                    className="color-compare-close"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="color-compare-grid">
                  {/* Colonne A : Coloris actif */}
                  <div className="color-compare-col is-active">
                    <div className="color-compare-photo">
                      <Image
                        src={compareColorA.image || product.image}
                        alt={compareColorA.name}
                        fill
                        sizes="(max-width: 780px) 45vw, 220px"
                      />
                      <span className="compare-pill-selected">Sélectionné</span>
                    </div>
                    <div className="color-compare-meta">
                      <div className="compare-color-title">
                        <i style={{ backgroundColor: compareColorA.hex }} />
                        <strong>{compareColorA.name}</strong>
                      </div>
                      <span className="compare-price">
                        {compareVariantA && isOrderable(compareVariantA)
                          ? formatPrice(compareVariantA.price)
                          : compareFromA !== null
                            ? `dès ${formatPrice(compareFromA)}`
                            : 'Sur demande'}
                      </span>
                      {size && compareVariantA && (
                        <span className={`detail-stock-badge ${compareVariantA.availability}`}>
                          {availabilityLabel(compareVariantA.availability, product.onOrderDelay)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Colonne B : Coloris à comparer */}
                  <div className="color-compare-col">
                    <div className="color-compare-photo">
                      <Image
                        src={compareColorB.image || product.image}
                        alt={compareColorB.name}
                        fill
                        sizes="(max-width: 780px) 45vw, 220px"
                      />
                    </div>
                    <div className="color-compare-meta">
                      <select
                        aria-label="Choisir le second coloris à comparer"
                        value={compareSecondIdx}
                        onChange={(e) => setCompareSecondIdx(Number(e.target.value))}
                        className="compare-color-select"
                      >
                        {product.colors.map((opt, i) => (
                          <option key={colorKey(opt)} value={i} disabled={i === colorIndex}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                      <span className="compare-price">
                        {compareVariantB && isOrderable(compareVariantB)
                          ? formatPrice(compareVariantB.price)
                          : compareFromB !== null
                            ? `dès ${formatPrice(compareFromB)}`
                            : 'Sur demande'}
                      </span>
                      {size && compareVariantB && (
                        <span className={`detail-stock-badge ${compareVariantB.availability}`}>
                          {availabilityLabel(compareVariantB.availability, product.onOrderDelay)}
                        </span>
                      )}
                      <button
                        type="button"
                        className="compare-choose-btn"
                        onClick={() => {
                          selectColor(compareSecondIdx)
                          setCompareOpen(false)
                        }}
                      >
                        Choisir {compareColorB.name}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Formula Selector */}
          <div className="selection-block">
            <div className="selection-title">
              <span>2. Formule</span>
              <strong>{activeFormula?.label ?? '—'}</strong>
            </div>
            <div className="formula-cards-list">
              {availableFormulas.map((f) => {
                const fromPriceForFormula = lowestPrice(product, { color: colorId, formula: f.id })
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={formulaId === f.id}
                    onClick={() => setSelectedFormulaId(f.id)}
                    className={`formula-card-option ${formulaId === f.id ? 'selected' : ''}`}
                  >
                    <div className="formula-card-top">
                      <strong>{f.label}</strong>
                      <span>{fromPriceForFormula !== null ? `dès ${formatPrice(fromPriceForFormula)}` : ''}</span>
                    </div>
                    {f.description && <p>{f.description}</p>}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="selection-block">
            <div className="selection-title">
              <span>3. Taille</span>
              <div className="selection-title-actions">
                <button
                  type="button"
                  onClick={() => setSizeModalOpen(true)}
                  className="inline-size-assistant-btn"
                >
                  <Sparkles size={13} />
                  <span>
                    {sizeProfile ? `Conseillée : ${sizeProfile.recommendedSize}` : 'Calculer ma taille'}
                  </span>
                </button>
                <Link
                  href={`/guide-des-tailles?retour=${encodeURIComponent(
                    `/produit/${product.slug}${from ? `?from=${encodeURIComponent(from)}` : ''}`
                  )}`}
                >
                  <Ruler size={12} /> Grille ↗
                </Link>
              </div>
            </div>

            <div className="size-options">
              {sizes.map((o) => {
                const isRec = sizeProfile?.recommendedSize === o.size
                const label = availabilityLabel(o.variant.availability, product.onOrderDelay)
                return (
                  <button
                    key={o.size}
                    type="button"
                    disabled={!o.orderable}
                    aria-pressed={size === o.size}
                    title={o.orderable ? `${o.size} · ${label} · ${formatPrice(o.variant.price)}` : `${o.size} · Indisponible`}
                    className={`${size === o.size ? 'selected' : ''} ${isRec ? 'recommended-ring' : ''} ${o.orderable ? o.variant.availability : 'unavailable'}`}
                    onClick={() => setSize(o.size)}
                  >
                    <span>{o.size}</span>
                    {isRec && <small className="size-rec-dot" title="Votre taille recommandée" />}
                  </button>
                )
              })}
            </div>
            <div className="size-legend-row">
              <span><i className="legend-dot in_stock" /> Disponible à Dakar (24h)</span>
              <span><i className="legend-dot on_order" /> Sur commande ({product.onOrderDelay || '10 à 15 j'})</span>
            </div>
            {size && variant && !canOrder && (
              <p className="selection-hint">
                La taille {size} n&apos;est pas disponible dans ce coloris/formule. Choisissez une autre taille ou comparez un autre coloris.
              </p>
            )}
            {!size && (
              <p className="selection-hint">
                Sélectionnez votre taille ou lancez l&apos;<strong>Assistant Taille Morphologique</strong> pour calculer votre coupe idéale.
              </p>
            )}
          </div>

          {/* Unhemmed Trousers & Express 30-Min Tailor Option */}
          {product.unhemmedNote !== false && (
            <div className="selection-block hem-option-block">
              <div className="hem-banner-top">
                <Scissors size={17} />
                <div>
                  <strong>Service Retouche Ourlet Express (30 min)</strong>
                  <p>
                    Nos pantalons sont livrés sans ourlet afin de garantir un tombé parfait sur vos souliers. Un maître tailleur est disponible à proximité immédiate de la boutique pour une retouche ultra-rapide.
                  </p>
                </div>
              </div>

              <label className="hem-checkbox-label">
                <input
                  type="checkbox"
                  checked={hemRequested}
                  onChange={(e) => setHemRequested(e.target.checked)}
                />
                <span>
                  Demander la retouche d&apos;ourlet avant ma livraison (+{formatPrice(3000)})
                </span>
              </label>

              {hemRequested && (
                <div className="hem-length-input-row">
                  <label>
                    Longueur totale du pantalon ou entrejambe (en cm, optionnel) :
                    <input
                      type="text"
                      placeholder="Ex: 102 cm (ou à confirmer avec notre tailleur)"
                      value={hemLengthCm}
                      onChange={(e) => setHemLengthCm(e.target.value)}
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Dual CTA Buttons: Cart + WhatsApp */}
          <div className="detail-cta-group">
            <button
              type="button"
              className="primary-cart-button"
              onClick={handleAddToCart}
              disabled={!canOrder}
            >
              <div className="btn-left">
                <ShoppingBag size={18} />
                <span>{canOrder ? 'Ajouter au panier' : 'Choisissez votre taille'}</span>
              </div>
              {unitTotal !== null && <strong>{formatPrice(unitTotal)}</strong>}
            </button>

            <div className="secondary-wa-row">
              <a
                className={`wa-direct-button ${canOrder ? '' : 'is-disabled'}`}
                href={canOrder ? waLink : undefined}
                aria-disabled={!canOrder}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={17} />
                <span>Commander sur WhatsApp</span>
                <span className="wa-arrow">↗</span>
              </a>

              <button
                type="button"
                className="preview-msg-button"
                onClick={() => setShowPreview(!showPreview)}
              >
                {showPreview ? 'Masquer' : 'Aperçu'}
              </button>
            </div>
          </div>

          {showPreview && (
            <div
              className="message-preview"
              role="dialog"
              aria-modal="true"
              aria-labelledby="preview-title"
            >
              <div className="preview-heading">
                <h2 id="preview-title">Récapitulatif de votre sélection</h2>
                <button onClick={() => setShowPreview(false)} aria-label="Fermer">
                  ×
                </button>
              </div>
              <pre>{message}</pre>
              <div className="preview-actions">
                <button
                  type="button"
                  className="copy-button"
                  onClick={() => {
                    navigator.clipboard?.writeText(message)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2500)
                  }}
                >
                  {copied ? 'Message copié !' : 'Copier le message'}
                </button>
                <a href={waLink} target="_blank" rel="noreferrer" className="preview-wa-link">
                  Ouvrir dans WhatsApp ↗
                </a>
              </div>
            </div>
          )}

          {/* Service Guarantees Box */}
          <div className="detail-service-guarantees">
            <div className="guarantee-row">
              <Truck size={16} />
              <div>
                <strong>{product.deliveryTime || 'Livraison Express 24h à Dakar'}</strong>
                <span>Plateau, Médina, Almadies, Mermoz, VDN, Parcelles &amp; expédition régions</span>
              </div>
            </div>
            <div className="guarantee-row">
              <ShieldCheck size={16} />
              <div>
                <strong>Paiement Wave, Orange Money ou à la livraison</strong>
                <span>WhatsApp Direct : {AMPA_WHATSAPP_DISPLAY} · Essayage possible au showroom</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Inline Expandable Virtual Try-On Studio on Product Page */}
      {showInlineTryOn && (
        <section className="inline-product-tryon-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">ESSAYAGE VIRTUEL SUR MESURE</p>
              <h2>Testez « {product.name} » sur votre photo</h2>
            </div>
            <button
              type="button"
              className="filter-reset-btn"
              onClick={() => setShowInlineTryOn(false)}
            >
              Fermer la cabine ×
            </button>
          </div>
          <VirtualTryOn
            products={allProducts.length > 0 ? allProducts : [product, ...relatedProducts]}
            initialSlug={product.slug}
            compact
          />
        </section>
      )}

      {/* Cross-sell Section */}
      {relatedProducts.length > 0 && (
        <section className="related-products-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">COMPLÉTEZ VOTRE VESTIAIRE</p>
              <h2>Pièces assorties &amp; Recommandations</h2>
            </div>
            <Link className="text-link" href="/collections/costumes">
              Voir tout le catalogue ↗
            </Link>
          </div>
          <div className="product-grid">
            {relatedProducts.slice(0, 3).map((rp) => (
              <ProductCard key={rp.slug} product={rp} />
            ))}
          </div>
        </section>
      )}

      <div className="detail-back">
        <Link href={from || `/collections/${product.category}`}>← Retour à la collection</Link>
      </div>
    </main>
  )
}
