'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'
import {
  Sparkles,
  ArrowUpRight,
  Truck,
  Scissors,
  Award,
  ChevronDown,
  Briefcase,
  Gift,
  Star,
  Camera,
  Play,
  Pause,
} from 'lucide-react'
import type { Product, ProductSubcategory } from '@/lib/products'
import { formatPrice } from '@/lib/products'
import { ProductCard } from './product-card'
import { useStore } from './store-context'

const CATALOG_TABS = [
  { id: 'all', label: 'Sélection' },
  { id: 'croises', label: 'Croisés' },
  { id: 'deux-trois-pieces', label: '2 & 3 Pièces' },
  { id: 'manteaux-blazers', label: 'Manteaux' },
  { id: 'buste', label: 'Sur Buste Tailleur' },
  { id: 'smokings-gala', label: 'Smokings' },
  { id: 'safari-sahelien', label: 'Safari' },
]

const COLLECTION_TILES_SPEC: {
  id: string
  tag: ProductSubcategory
  title: string
  subtitle: string
  href: string
  fallbackImage: string
  large?: boolean
}[] = [
  {
    id: 'croises',
    tag: 'croises',
    title: 'Costumes Croisés « Le Diplomate »',
    subtitle: "Coupe 2×1 · Laine Super 200's",
    href: '/collections/costumes?coupe=croises',
    fallbackImage: '/ampa-diplomate.png',
    large: true,
  },
  {
    id: 'manteaux-blazers',
    tag: 'manteaux-blazers',
    title: 'Manteaux Croisés & Cachemire',
    subtitle: 'Longueur genou · Laine & Cachemire',
    href: '/collections/manteaux?coupe=manteaux-blazers',
    fallbackImage: '/ampa-buste-manteau-camel.jpg',
  },
  {
    id: 'deux-trois-pieces',
    tag: 'deux-trois-pieces',
    title: '2 & 3 Pièces VIP',
    subtitle: 'Coupes droites & carreaux avec gilet',
    href: '/collections/costumes?coupe=deux-trois-pieces',
    fallbackImage: '/ampa-buste-3pieces-carreaux-gris.jpg',
  },
  {
    id: 'smokings-gala',
    tag: 'smokings-gala',
    title: 'Smokings de Gala',
    subtitle: 'Revers châle satin de soie',
    href: '/collections/costumes?coupe=smokings-gala',
    fallbackImage: '/ampa-smoking.png',
  },
  {
    id: 'safari-sahelien',
    tag: 'safari-sahelien',
    title: 'Costumes Safari',
    subtitle: 'Col chemise & gabardine respirante',
    href: '/collections/manteaux?coupe=safari-sahelien',
    fallbackImage: '/ampa-safari.png',
  },
]

const FAQ_ITEMS = [
  {
    q: 'Comment être certain de choisir la bonne taille sans essayer en boutique ?',
    a: 'Notre Assistant de Taille Morphologique calcule votre taille européenne exacte (de 44 à 62) en croisant votre stature, votre poids et votre morphologie. De plus, nos pantalons disposent de pattes de serrage latérales permettant d’ajuster la ceinture de +/– 4 cm.',
  },
  {
    q: 'Quelle différence entre « Disponible à Dakar » et « Sur commande » ?',
    a: 'Les tailles indiquées « Disponible à Dakar » sont physiquement en stock au showroom et livrées en 24h (ou 3h–12h selon le quartier). Les tailles « Sur commande » sont préparées sur arrivage fournisseur dans le délai indiqué sur la fiche produit.',
  },
  {
    q: 'Pourquoi vos pantalons sont-ils livrés sans ourlet ?',
    a: 'Nos pantalons sont confectionnés avec une réserve de longueur non ourlée afin de tomber au millimètre près sur vos souliers. Notre maître tailleur partenaire près du showroom à Dakar réalise votre ourlet en 30 minutes avant livraison.',
  },
  {
    q: 'Quels moyens de paiement acceptez-vous ?',
    a: 'Vous pouvez régler votre commande via Wave, Orange Money, en espèces directement à la livraison à Dakar, ou lors de votre passage au showroom.',
  },
]

const ROMAN_INDEX = ['I', 'II', 'III', 'IV', 'V']

function shortHeroTitle(name: string) {
  const guillemet = name.match(/«\s*([^»]+)\s*»/)
  if (guillemet?.[1]) return `${guillemet[1]}.`
  const words = name.trim().split(/\s+/)
  return `${words.slice(0, 3).join(' ')}.`
}

export function HomeShowcase({ products }: { products: Product[] }) {
  const { allProducts, setSizeModalOpen, sizeProfile } = useStore()
  const liveProducts = useMemo(
    () => (products.length > 0 ? products : allProducts),
    [products, allProducts]
  )

  // Scènes Hero 100 % pilotées par les produits publiés (avec repli gracieux automatique).
  const heroScenes = useMemo(() => {
    const featured = liveProducts
      .filter((p) => p.featured)
      .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
    const pool = (featured.length > 0 ? featured : liveProducts).slice(0, 5)

    return pool.map((p, idx) => {
      const companion =
        liveProducts.find(
          (other) =>
            other.slug !== p.slug &&
            other.category === p.category &&
            other.presentation === 'buste'
        ) ?? liveProducts.find((other) => other.slug !== p.slug)

      return {
        id: p.slug,
        product: p,
        sceneLabel: `PIÈCE ${ROMAN_INDEX[idx] ?? idx + 1} · ${(p.collectionLabel || 'SIGNATURE').toUpperCase()}`,
        title: shortHeroTitle(p.name),
        italicLine: p.heroTagline || p.subtitle || 'L’élégance tailleur à Dakar.',
        subtitle: p.description,
        image: p.image,
        fabricSpec: p.fabric || p.cut || "Super 200's · Laine Vierge",
        price: p.price,
        href: `/produit/${p.slug}`,
        availability: p.availability,
        busteCompanion: companion
          ? {
              image: companion.image,
              title: companion.name.length > 34 ? `${companion.name.slice(0, 32)}…` : companion.name,
              href: `/produit/${companion.slug}`,
            }
          : null,
        panClass: `kb-pan-${(idx % 3) + 1}`,
      }
    })
  }, [liveProducts])

  const [heroIdx, setHeroIdx] = useState(0)
  const [reelPlaying, setReelPlaying] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [showAllGrid, setShowAllGrid] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const safeHeroIdx = heroScenes.length > 0 ? heroIdx % heroScenes.length : 0
  const activeScene = heroScenes[safeHeroIdx]

  useEffect(() => {
    if (!reelPlaying || heroScenes.length <= 1) return
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroScenes.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [reelPlaying, heroScenes.length, safeHeroIdx])

  // Tuiles Collections calculées dynamiquement (images, nombre de pièces et prix « dès … »).
  const dynamicCollectionTiles = useMemo(() => {
    return COLLECTION_TILES_SPEC.map((spec) => {
      const items = liveProducts.filter((p) => p.collectionTag === spec.tag)
      const prices = items
        .map((p) => p.price)
        .filter((price): price is number => typeof price === 'number' && price > 0)
      const minPrice = prices.length ? Math.min(...prices) : null
      const lead =
        items.find((p) => p.featured) ??
        items[0]

      return {
        ...spec,
        count: items.length,
        minPrice,
        image: lead?.image || spec.fallbackImage,
      }
    }).filter((tile) => tile.count > 0 || tile.large)
  }, [liveProducts])

  const filteredProducts = useMemo(() => {
    return liveProducts.filter((p) => {
      if (activeTab === 'all') return true
      if (activeTab === 'buste') return p.presentation === 'buste'
      return p.collectionTag === activeTab
    })
  }, [liveProducts, activeTab])

  const visibleGridProducts = showAllGrid ? filteredProducts : filteredProducts.slice(0, 8)

  return (
    <main>
      {/* 1. Dynamic Editorial Hero (Mobile-First: garment visual first above the fold!) */}
      {activeScene && (
        <section className="hero-cinema">
          <div className="hero-architectural-grid" aria-hidden="true" />

          <div className="hero-cinema-inner">
            {/* Editorial Copy Column (Left on Desktop, Below Photo on Mobile) */}
            <div className="hero-editorial-col">
              <div className="hero-live-status-row">
                <span className="hero-atelier-pill">
                  <i className="hero-pulse-dot" />
                  MAISON AMPA · DAKAR
                </span>
                <span className="hero-scene-counter">{activeScene.sceneLabel}</span>
              </div>

              <h1 key={activeScene.id} className="hero-couture-title">
                <span>{activeScene.title}</span>
                <em>{activeScene.italicLine}</em>
              </h1>

              <p key={`sub-${activeScene.id}`} className="hero-couture-lead">
                {activeScene.subtitle}
              </p>

              <div className="hero-specs-ribbon">
                <div>
                  <small>MATIÈRE &amp; COUPE</small>
                  <strong>{activeScene.fabricSpec}</strong>
                </div>
                <span className="hero-spec-divider" />
                <div>
                  <small>TARIF BOUTIQUE</small>
                  <strong className="gold">
                    {activeScene.price !== null ? `dès ${formatPrice(activeScene.price)}` : 'Sur demande'}
                  </strong>
                </div>
                <span className="hero-spec-divider" />
                <div>
                  <small>DISPONIBILITÉ</small>
                  <strong>
                    {activeScene.availability === 'available'
                      ? 'Stock Dakar · 24h'
                      : 'Sur commande'}
                  </strong>
                </div>
              </div>

              <div className="hero-cta-row">
                <Link className="hero-primary-btn" href={activeScene.href}>
                  <span>Découvrir la pièce</span>
                  <ArrowUpRight size={16} />
                </Link>
                <button
                  type="button"
                  className="hero-secondary-btn"
                  onClick={() => setSizeModalOpen(true)}
                >
                  <Sparkles size={15} />
                  <span>{sizeProfile ? `Ma taille : ${sizeProfile.recommendedSize}` : 'Calculer ma taille'}</span>
                </button>
                <Link className="hero-tertiary-btn" href="/essayage-virtuel">
                  <Camera size={14} />
                  <span>Essayage photo</span>
                </Link>
              </div>
            </div>

            {/* Stage Photo Column (Right on Desktop, FIRST ABOVE THE FOLD on Mobile!) */}
            <div className="hero-stage-col">
              <div className="hero-reel-frame">
                <div
                  key={activeScene.id}
                  className={`hero-reel-slide is-active ${reelPlaying ? activeScene.panClass : ''}`}
                >
                  <Image
                    src={activeScene.image}
                    alt={`${activeScene.product.name} — Maison AMPA Dakar`}
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 46vw"
                  />
                </div>

                {/* Top Controls */}
                <div className="hero-reel-topbar">
                  <span className="hero-reel-badge">
                    <i className={`reel-rec-dot ${reelPlaying ? 'playing' : ''}`} />
                    {activeScene.product.badge || 'À LA UNE · DAKAR'}
                  </span>
                  {heroScenes.length > 1 && (
                    <button
                      type="button"
                      className="hero-reel-play-btn"
                      onClick={() => setReelPlaying((p) => !p)}
                      aria-label={reelPlaying ? 'Mettre le défilement en pause' : 'Relancer le défilement'}
                      title={reelPlaying ? 'Pause' : 'Lecture'}
                    >
                      {reelPlaying ? <Pause size={13} /> : <Play size={13} />}
                    </button>
                  )}
                </div>

                {/* Mobile-Only Above-the-Fold Quick Overlay */}
                <div className="hero-mobile-caption">
                  <div className="hero-mobile-caption-text">
                    <small>{activeScene.product.collectionLabel}</small>
                    <strong>{activeScene.title}</strong>
                    <span>
                      {activeScene.price !== null ? `dès ${formatPrice(activeScene.price)}` : 'Prix sur demande'}
                    </span>
                  </div>
                  <Link href={activeScene.href} className="hero-mobile-caption-cta">
                    Voir <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>

              {/* Desktop Companion Buste Card */}
              {activeScene.busteCompanion && (
                <Link href={activeScene.busteCompanion.href} className="hero-floating-buste-card">
                  <div className="floating-buste-thumb">
                    <Image
                      src={activeScene.busteCompanion.image}
                      alt={activeScene.busteCompanion.title}
                      fill
                      sizes="80px"
                    />
                  </div>
                  <div className="floating-buste-info">
                    <small>VUE ATELIER</small>
                    <strong>{activeScene.busteCompanion.title}</strong>
                    <span>
                      Explorer <ArrowUpRight size={12} />
                    </span>
                  </div>
                </Link>
              )}
            </div>
          </div>

          {/* Interactive Dynamic Scene Selector */}
          {heroScenes.length > 1 && (
            <div className="hero-filmstrip-dock" role="tablist" aria-label="Pièces mises en avant">
              {heroScenes.map((scene, i) => {
                const active = i === safeHeroIdx
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setHeroIdx(i)}
                    className={`filmstrip-item ${active ? 'active' : ''}`}
                  >
                    <div className="filmstrip-thumb">
                      <Image src={scene.image} alt={scene.title} fill sizes="56px" />
                    </div>
                    <div className="filmstrip-meta">
                      <strong>{scene.title.replace('.', '')}</strong>
                      <span>
                        {scene.price !== null ? formatPrice(scene.price) : scene.product.collectionLabel}
                      </span>
                    </div>
                    <div className="filmstrip-progress-track" aria-hidden="true">
                      <span
                        key={`${scene.id}-${active}-${reelPlaying}`}
                        className={`filmstrip-progress-fill ${active && reelPlaying ? 'animating' : active ? 'paused-full' : ''}`}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* 2. Luxury Service Pillars Strip */}
      <section className="service-pillars-bar">
        <div className="pillar-card">
          <Award size={20} />
          <div>
            <strong>Sélection Tailleur</strong>
            <span>Costumes 2 &amp; 3 pièces, croisés &amp; manteaux</span>
          </div>
        </div>
        <div className="pillar-card">
          <Camera size={20} />
          <div>
            <strong>Essayage Virtuel Photo</strong>
            <span>Testez chaque silhouette sur vous</span>
          </div>
        </div>
        <div className="pillar-card">
          <Scissors size={20} />
          <div>
            <strong>Ourlet Express 30 min</strong>
            <span>Ajusté par notre maître tailleur</span>
          </div>
        </div>
        <div className="pillar-card">
          <Truck size={20} />
          <div>
            <strong>Stock Dakar &amp; Sur Commande</strong>
            <span>Livraison 24h · Wave &amp; Orange Money</span>
          </div>
        </div>
      </section>

      {/* 3. Dynamic Visual Category Bento Grid */}
      <section className="section-wrap categories-bento-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LES UNIVERS DU VESTIAIRE · DAKAR</p>
            <h2>Collections</h2>
          </div>
          <Link className="text-link" href="/collections/costumes">
            Tout le catalogue ↗
          </Link>
        </div>

        <div className="bento-collections-grid">
          {dynamicCollectionTiles.map((tile) => (
            <Link
              key={tile.id}
              className={`bento-tile ${tile.large ? 'bento-tile-large' : ''}`}
              href={tile.href}
            >
              <Image
                src={tile.image}
                alt={tile.title}
                fill
                sizes={tile.large ? '(max-width: 800px) 100vw, 50vw' : '(max-width: 800px) 50vw, 25vw'}
              />
              <div className="bento-overlay">
                <span className="bento-tag">
                  {tile.minPrice !== null ? `DÈS ${formatPrice(tile.minPrice)?.toUpperCase()}` : 'COLLECTION AMPA'}
                  {tile.count > 0 ? ` · ${tile.count} PIÈCE${tile.count > 1 ? 'S' : ''}` : ''}
                </span>
                <h3>{tile.title} ↗</h3>
                <p>{tile.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Curated Interactive Tabbed Product Catalog on Homepage */}
      <section className="section-wrap catalog-showcase-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CATALOGUE EN DIRECT · MIS À JOUR DEPUIS L&apos;ATELIER</p>
            <h2>Pièces Signatures</h2>
          </div>
          <Link className="text-link" href="/collections/costumes">
            Tout voir ({liveProducts.length}) ↗
          </Link>
        </div>

        <div className="home-catalog-tabs" role="tablist">
          {CATALOG_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => {
                setActiveTab(t.id)
                setShowAllGrid(false)
              }}
              className={`home-tab-btn ${activeTab === t.id ? 'active' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {visibleGridProducts.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>

        {filteredProducts.length > 8 && (
          <div className="home-catalog-more-row">
            <button
              type="button"
              className="home-show-more-btn"
              onClick={() => setShowAllGrid((v) => !v)}
            >
              {showAllGrid
                ? 'Réduire la sélection'
                : `Afficher les ${filteredProducts.length - 8} autres pièces`}
            </button>
          </div>
        )}
      </section>

      {/* 5. Interactive Tools Hub */}
      <section className="section-wrap corporate-gift-banner">
        <div className="cg-card cg-card-dark">
          <div className="cg-icon">
            <Camera size={22} />
          </div>
          <span className="eyebrow">CABINE D&apos;ESSAYAGE VIRTUEL</span>
          <h3>Essayer un costume sur votre photo</h3>
          <p>
            Importez votre portrait ou prenez un selfie pour visualiser nos costumes croisés, 3 pièces, smokings et manteaux directement sur vous.
          </p>
          <Link href="/essayage-virtuel" className="cg-link">
            Ouvrir la cabine d&apos;essayage ↗
          </Link>
        </div>

        <div className="cg-card">
          <div className="cg-icon">
            <Sparkles size={22} />
          </div>
          <span className="eyebrow">ASSISTANT MORPHOLOGIQUE 30S</span>
          <h3>Connaître votre taille exacte (44 à 62)</h3>
          <p>
            Renseignez votre stature, votre poids et votre silhouette : notre algorithme tailleur détermine votre coupe idéale et calibre aussi le repère de longueur de nos manteaux.
          </p>
          <Link href="/guide-des-tailles" className="cg-link">
            Calculer ma taille ↗
          </Link>
        </div>

        <div className="cg-card">
          <div className="cg-icon">
            <Briefcase size={22} />
          </div>
          <span className="eyebrow">ENTREPRISES &amp; CORTÈGES MARIAGE</span>
          <h3>Corporate Dress Plan &amp; Mariés</h3>
          <p>
            Jusqu&apos;à <strong>-20 % de remise groupe</strong> dès 3 à 10 tenues, avec prise de mesures sur site à Dakar et retouches d&apos;ourlets offertes.
          </p>
          <Link href="/contact#corporate" className="cg-link">
            Simuler un devis groupe ↗
          </Link>
        </div>

        <div className="cg-card cg-card-dark">
          <div className="cg-icon">
            <Gift size={22} />
          </div>
          <span className="eyebrow">CADEAU D&apos;EXCEPTION</span>
          <h3>Cartes Cadeaux Digitales AMPA</h3>
          <p>
            Offrez un costume croisé, un manteau ou un coffret chemise &amp; soie sans risque de vous tromper de taille, avec retouche ourlet 30 min incluse.
          </p>
          <Link href="/contact#cartes-cadeaux" className="cg-link">
            Choisir une Carte Cadeau ↗
          </Link>
        </div>
      </section>

      {/* 6. Client Testimonials in Dakar */}
      <section className="section-wrap testimonials-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ILS PORTENT LA MAISON AMPA À DAKAR</p>
            <h2>Avis Clients</h2>
          </div>
        </div>

        <div className="testimonials-grid">
          <article className="testimonial-card">
            <div className="stars-row">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill="currentColor" />
              ))}
            </div>
            <p>
              « L&apos;assistant de taille m&apos;a recommandé le 52 pour le costume croisé Le Diplomate Tabac. Livré aux Almadies en moins de 6 heures avec l&apos;ourlet déjà ajusté. »
            </p>
            <footer>
              <strong>Me Cheikh A. Tidiane Sy</strong>
              <span>Avocat à la Cour · Dakar Plateau</span>
            </footer>
          </article>

          <article className="testimonial-card">
            <div className="stars-row">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill="currentColor" />
              ))}
            </div>
            <p>
              « Nous avons habillé le marié et 6 témoins avec le Smoking Le Souverain. Les pattes de serrage au pantalon et la retouche express en 30 minutes ont tout changé. »
            </p>
            <footer>
              <strong>M. Mouhamadou Lamine Ndiaye</strong>
              <span>Cortège Mariage VIP · Mermoz, Dakar</span>
            </footer>
          </article>

          <article className="testimonial-card">
            <div className="stars-row">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill="currentColor" />
              ))}
            </div>
            <p>
              « Le manteau croisé Camel en laine et cachemire tombe parfaitement sur mon costume. Le comparateur de coloris m&apos;a aidé à trancher entre Camel et Noir Onyx en une minute. »
            </p>
            <footer>
              <strong>M. Ibrahima Fall</strong>
              <span>Directeur Financier · Point E, Dakar</span>
            </footer>
          </article>
        </div>
      </section>

      {/* 7. Interactive FAQ Section */}
      <section className="section-wrap faq-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">GUIDE D&apos;ACHAT</p>
            <h2>Questions fréquentes</h2>
          </div>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} className="faq-chevron" />
                </button>
                {isOpen && <p className="faq-answer">{item.a}</p>}
              </div>
            )
          })}
        </div>
      </section>

      {/* 8. Brand Manifesto Note */}
      <section className="brand-note">
        <span className="eyebrow">LA SIGNATURE SARTORIALE DE DAKAR</span>
        <p>
          De la coupe croisée <span>« Le Diplomate »</span> aux manteaux de voyage et 3 pièces, une allure souveraine façonnée pour vous.
        </p>
      </section>
    </main>
  )
}
