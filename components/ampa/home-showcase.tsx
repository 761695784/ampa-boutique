'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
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
import type { Product } from '@/lib/products'
import { formatPrice } from '@/lib/products'
import { ProductCard } from './product-card'
import { useStore } from './store-context'

const HERO_SCENES = [
  {
    id: 'diplomate',
    sceneLabel: 'SCÈNE I · LE CROISÉ ICONIQUE',
    name: 'Le Diplomate.',
    italicLine: 'L’autorité du croisé.',
    subtitle:
      'Drap de laine vierge Super 200’s, larges revers en pointe surpiqués et pantalon à pattes de serrage latérales sans ceinture.',
    image: '/ampa-hero.png',
    busteImage: '/ampa-buste-croise-indigo.jpg',
    busteTitle: 'Exposition Buste · Bleu Indigo',
    busteHref: '/produit/costume-croise-buste-bleu-indigo',
    fabricSpec: "Super 200's · Coupe 6×2",
    price: 95000,
    href: '/produit/costume-croise-le-diplomate-olive',
    panClass: 'kb-pan-1',
  },
  {
    id: 'senateur',
    sceneLabel: 'SCÈNE II · COUPE DROITE 8 NUANCES',
    name: 'Le Sénateur.',
    italicLine: 'La ligne droite souveraine.',
    subtitle:
      'Pour ceux qui privilégient la sobriété d’un boutonnage simple 2 boutons non croisé, décliné en huit nuances exécutives.',
    image: '/ampa-look-croise-indigo.jpg',
    busteImage: '/ampa-buste-droit-marine.jpg',
    busteTitle: 'Coupe Droite · 8 Coloris',
    busteHref: '/produit/costume-droit-le-senateur-bleu-marine',
    fabricSpec: 'Coupe Droite · Pantalon Gurkha',
    price: 85000,
    href: '/produit/costume-droit-le-senateur-bleu-marine',
    panClass: 'kb-pan-2',
  },
  {
    id: 'palais',
    sceneLabel: 'SCÈNE III · MARIAGES & GRANDS SOIRS',
    name: 'Le Palais.',
    italicLine: 'L’éclat du soir à Dakar.',
    subtitle:
      'Veste dinner ivoire à revers châle gainé de satin de soie noir et pantalon onyx fuselé pour les mariés et galas.',
    image: '/ampa-look-smoking-ivoire.jpg',
    busteImage: '/ampa-smoking.png',
    busteTitle: 'Smoking Noir Onyx Intégral',
    busteHref: '/produit/smoking-gala-imperial-noir',
    fabricSpec: 'Satin de Soie · Édition Marié',
    price: 130000,
    href: '/produit/smoking-gala-palais-ivoire-satin',
    panClass: 'kb-pan-3',
  },
  {
    id: 'gouverneur',
    sceneLabel: 'SCÈNE IV · ALLURE SAHÉLIENNE',
    name: 'Le Gouverneur.',
    italicLine: 'L’esprit Safari moderne.',
    subtitle:
      'Tunique tailleur 5 boutons à col chemise structuré, portée sans cravate avec une élégance fraîche et infroissable.',
    image: '/ampa-look-safari-emeraude.jpg',
    busteImage: '/ampa-buste-safari-emeraude.jpg',
    busteTitle: 'Vue Buste · Vert Forêt',
    busteHref: '/produit/costume-safari-buste-vert-emeraude',
    fabricSpec: 'Gabardine Respirante · 24h Dakar',
    price: 85000,
    href: '/produit/costume-safari-buste-vert-emeraude',
    panClass: 'kb-pan-1',
  },
  {
    id: 'dignitaire',
    sceneLabel: 'SCÈNE V · HAUTE CÉRÉMONIE',
    name: 'Le Dignitaire.',
    italicLine: 'La noblesse du Col Mao.',
    subtitle:
      'Col officier rigide rehaussé de cinq boutons cerclés d’or et pochette coordonnée pour les réceptions d’apparat.',
    image: '/ampa-buste-mao-noir-or.jpg',
    busteImage: '/ampa-buste-croise-bordeaux.jpg',
    busteTitle: 'L’Excellence · Bordeaux Cru',
    busteHref: '/produit/costume-croise-bordeaux-imperial',
    fabricSpec: 'Col Officier · Boutons Or',
    price: 105000,
    href: '/produit/costume-col-mao-souverain-noir-or',
    panClass: 'kb-pan-2',
  },
]

const CATALOG_TABS = [
  { id: 'all', label: 'Tout' },
  { id: 'droits', label: 'Coupes Droites (Non Croisés)' },
  { id: 'croises', label: 'Croisés' },
  { id: 'buste', label: 'Sur Buste Tailleur' },
  { id: 'col-mao-ceremonie', label: 'Col Mao' },
  { id: 'smokings-gala', label: 'Smokings' },
  { id: 'safari-sahelien', label: 'Safari' },
  { id: 'manteaux-accessoires', label: 'Manteaux & Coffrets' },
]

const FAQ_ITEMS = [
  {
    q: 'Comment être certain de choisir la bonne taille sans essayer en boutique ?',
    a: 'Notre Assistant de Taille Morphologique calcule votre taille européenne exacte (de 44 à 60) en croisant votre taille en cm, votre poids et votre morphologie avec 95 % de précision. De plus, nos pantalons disposent de pattes de serrage latérales permettant d’ajuster la ceinture de +/– 4 cm.',
  },
  {
    q: 'Pourquoi vos pantalons sont-ils livrés sans ourlet ?',
    a: 'Nos pantalons Super 200’s sont confectionnés avec une réserve de longueur non ourlée afin de s’adapter au millimètre près à votre stature. Notre maître tailleur partenaire près du showroom à Dakar réalise votre ourlet en 30 minutes avant la livraison.',
  },
  {
    q: 'Quels sont les délais et modes de livraison à Dakar et au Sénégal ?',
    a: 'Nous assurons une Livraison Express en 24h (souvent en 3h à 12h selon le quartier à Dakar). Nous expédions également dans toutes les régions du Sénégal (24h–48h) et à l’international via DHL.',
  },
  {
    q: 'Quels moyens de paiement acceptez-vous ?',
    a: 'Vous pouvez régler votre commande via Wave, Orange Money, en espèces directement à la livraison à Dakar, ou lors de votre passage au showroom.',
  },
]

export function HomeShowcase({ products }: { products: Product[] }) {
  const { allProducts, setSizeModalOpen, sizeProfile } = useStore()
  const liveProducts = allProducts.length > 0 ? allProducts : products
  const [heroIdx, setHeroIdx] = useState(0)
  const [reelPlaying, setReelPlaying] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const activeScene = HERO_SCENES[heroIdx]

  useEffect(() => {
    if (!reelPlaying) return
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SCENES.length)
    }, 5600)
    return () => window.clearInterval(timer)
  }, [reelPlaying, heroIdx])

  const filteredProducts = liveProducts.filter((p) => {
    if (activeTab === 'all') return true
    if (activeTab === 'droits') return p.collectionTag === 'deux-trois-pieces'
    if (activeTab === 'buste') return p.presentation === 'buste'
    if (activeTab === 'manteaux-accessoires') {
      return p.collectionTag === 'manteaux-blazers' || p.collectionTag === 'chemises-accessoires'
    }
    return p.collectionTag === activeTab
  })

  return (
    <main>
      {/* 1. Immersive Cinematic Lookbook Reel Hero */}
      <section className="hero-cinema">
        {/* Ambient blurred atmospheric projection behind the stage */}
        <div className="hero-ambient-backdrop" aria-hidden="true">
          <Image
            key={`amb-${activeScene.image}`}
            src={activeScene.image}
            alt=""
            fill
            sizes="100vw"
          />
        </div>
        <div className="hero-architectural-grid" aria-hidden="true" />

        <div className="hero-cinema-inner">
          {/* Left: Editorial Couture Manifesto */}
          <div className="hero-editorial-col">
            <div className="hero-live-status-row">
              <span className="hero-atelier-pill">
                <i className="hero-pulse-dot" />
                MAISON DE TAILLEUR · DAKAR
              </span>
              <span className="hero-scene-counter">{activeScene.sceneLabel}</span>
            </div>

            <h1 key={activeScene.id} className="hero-couture-title">
              <span>{activeScene.name}</span>
              <em>{activeScene.italicLine}</em>
            </h1>

            <p key={`sub-${activeScene.id}`} className="hero-couture-lead">
              {activeScene.subtitle}
            </p>

            <div className="hero-specs-ribbon">
              <div>
                <small>CONFECTION</small>
                <strong>{activeScene.fabricSpec}</strong>
              </div>
              <span className="hero-spec-divider" />
              <div>
                <small>TARIF BOUTIQUE</small>
                <strong className="gold">{formatPrice(activeScene.price)}</strong>
              </div>
              <span className="hero-spec-divider" />
              <div>
                <small>ATELIER DAKAR</small>
                <strong>Ourlet 30 min · 24h</strong>
              </div>
            </div>

            <div className="hero-cta-row">
              <Link className="hero-primary-btn" href={activeScene.href}>
                <span>Explorer la pièce</span>
                <ArrowUpRight size={16} />
              </Link>
              <Link className="hero-secondary-btn" href="/essayage-virtuel">
                <Camera size={15} />
                <span>Essayer sur moi</span>
              </Link>
              <button
                type="button"
                className="hero-tertiary-btn"
                onClick={() => setSizeModalOpen(true)}
              >
                <Sparkles size={14} />
                <span>{sizeProfile ? `Taille ${sizeProfile.recommendedSize}` : 'Ma taille 30s'}</span>
              </button>
            </div>
          </div>

          {/* Right: Animated Cinema Reel Frame + Floating Atelier Buste Inset */}
          <div className="hero-stage-col">
            <div className="hero-reel-frame">
              {HERO_SCENES.map((scene, idx) => {
                const isActive = idx === heroIdx
                return (
                  <div
                    key={scene.id}
                    className={`hero-reel-slide ${isActive ? 'is-active' : ''} ${reelPlaying ? scene.panClass : ''}`}
                    aria-hidden={!isActive}
                  >
                    <Image
                      src={scene.image}
                      alt={`${scene.name} ${scene.italicLine}`}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 900px) 100vw, 46vw"
                    />
                  </div>
                )
              })}

              {/* Top-left Live Film Reel Indicator + Play/Pause Control */}
              <div className="hero-reel-topbar">
                <span className="hero-reel-badge">
                  <i className={`reel-rec-dot ${reelPlaying ? 'playing' : ''}`} />
                  FILM LOOKBOOK 2026
                </span>
                <button
                  type="button"
                  className="hero-reel-play-btn"
                  onClick={() => setReelPlaying((p) => !p)}
                  aria-label={reelPlaying ? 'Mettre le film en pause' : 'Relancer le film'}
                  title={reelPlaying ? 'Pause' : 'Lecture'}
                >
                  {reelPlaying ? <Pause size={13} /> : <Play size={13} />}
                </button>
              </div>

              {/* Rotating Sartorial Monogram Seal */}
              <div className="hero-rotating-seal" aria-hidden="true">
                <svg viewBox="0 0 120 120" className="seal-spin-svg">
                  <defs>
                    <path
                      id="ampaSealPath"
                      d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                    />
                  </defs>
                  <text fill="#f0cf85" fontSize="8.6" fontWeight="700" letterSpacing="3.1">
                    <textPath href="#ampaSealPath">
                      MAISON AMPA · DAKAR · SUPER 200&apos;S ·
                    </textPath>
                  </text>
                </svg>
                <Scissors size={16} className="seal-center-icon" />
              </div>
            </div>

            {/* Overlapping Floating Glassmorphic Buste Companion Card */}
            <Link href={activeScene.busteHref} className="hero-floating-buste-card">
              <div className="floating-buste-thumb">
                <Image
                  key={activeScene.busteImage}
                  src={activeScene.busteImage}
                  alt={activeScene.busteTitle}
                  fill
                  sizes="90px"
                />
              </div>
              <div className="floating-buste-info">
                <small>PIÈCE ASSOCIÉE</small>
                <strong>{activeScene.busteTitle}</strong>
                <span>
                  Voir sur buste <ArrowUpRight size={12} />
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Bottom 5-Scene Interactive Visual Filmstrip with Live Progress Bar */}
        <div className="hero-filmstrip-dock" role="tablist" aria-label="Scènes du film lookbook">
          {HERO_SCENES.map((scene, i) => {
            const active = i === heroIdx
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
                  <Image src={scene.image} alt={scene.name} fill sizes="56px" />
                </div>
                <div className="filmstrip-meta">
                  <strong>{scene.name.replace('.', '')}</strong>
                  <span>{scene.fabricSpec.split('·')[0]}</span>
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
      </section>

      {/* 2. Luxury Service Pillars Strip */}
      <section className="service-pillars-bar">
        <div className="pillar-card">
          <Award size={20} />
          <div>
            <strong>Laine Super 200&apos;s</strong>
            <span>Tombé impeccable &amp; respirant</span>
          </div>
        </div>
        <div className="pillar-card">
          <Camera size={20} />
          <div>
            <strong>Essayage Virtuel Photo</strong>
            <span>Testez chaque costume sur vous</span>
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
            <strong>Livraison 24h Dakar</strong>
            <span>Wave, Orange Money ou Livraison</span>
          </div>
        </div>
      </section>

      {/* 3. Visual Category Bento Grid */}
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
          <Link
            className="bento-tile bento-tile-large"
            href="/collections/costumes?coupe=croises"
          >
            <Image
              src="/ampa-diplomate.png"
              alt="Costumes Croisés Le Diplomate"
              fill
              sizes="(max-width: 800px) 100vw, 50vw"
            />
            <div className="bento-overlay">
              <span className="bento-tag">GAMME ICONIQUE · 95 000 FCFA</span>
              <h3>Costumes Croisés « Le Diplomate » ↗</h3>
              <p>Coupe 2×1 · Super 200&apos;s 100% Laine</p>
            </div>
          </Link>

          <Link
            className="bento-tile"
            href="/collections/costumes?coupe=deux-trois-pieces"
          >
            <Image
              src="/ampa-three-piece.png"
              alt="Costumes 2 & 3 Pièces VIP"
              fill
              sizes="(max-width: 800px) 50vw, 25vw"
            />
            <div className="bento-overlay">
              <span className="bento-tag">DÈS 78 000 FCFA</span>
              <h3>2 &amp; 3 Pièces VIP ↗</h3>
              <p>Laine froide &amp; gilets croisés</p>
            </div>
          </Link>

          <Link
            className="bento-tile"
            href="/collections/costumes?coupe=smokings-gala"
          >
            <Image
              src="/ampa-smoking.png"
              alt="Smokings & Cérémonie"
              fill
              sizes="(max-width: 800px) 50vw, 25vw"
            />
            <div className="bento-overlay">
              <span className="bento-tag">125 000 FCFA</span>
              <h3>Smokings de Gala ↗</h3>
              <p>Revers châle satin de soie</p>
            </div>
          </Link>

          <Link
            className="bento-tile"
            href="/collections/manteaux?coupe=safari-sahelien"
          >
            <Image
              src="/ampa-safari.png"
              alt="Costumes Safari Sahéliens"
              fill
              sizes="(max-width: 800px) 50vw, 25vw"
            />
            <div className="bento-overlay">
              <span className="bento-tag">85 000 FCFA</span>
              <h3>Costumes Safari ↗</h3>
              <p>Col chemise &amp; tissu infroissable</p>
            </div>
          </Link>

          <Link
            className="bento-tile"
            href="/collections/manteaux"
          >
            <Image
              src="/ampa-coat.png"
              alt="Manteaux & Coffrets Accessoires"
              fill
              sizes="(max-width: 800px) 50vw, 25vw"
            />
            <div className="bento-overlay">
              <span className="bento-tag">DÈS 35 000 FCFA</span>
              <h3>Manteaux &amp; Coffrets ↗</h3>
              <p>Cachemire, chemises &amp; cravates</p>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. Interactive Tabbed Product Catalog on Homepage */}
      <section className="section-wrap catalog-showcase-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SÉLECTION AMPA · LIVRAISON 24H DAKAR</p>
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
              onClick={() => setActiveTab(t.id)}
              className={`home-tab-btn ${activeTab === t.id ? 'active' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {filteredProducts.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* 5. Clean 2-Card Interactive Tools Hub (Essayage Virtuel + Assistant Taille + Corporate + Cartes Cadeaux) */}
      <section className="section-wrap corporate-gift-banner">
        <div className="cg-card cg-card-dark">
          <div className="cg-icon">
            <Camera size={22} />
          </div>
          <span className="eyebrow">CABINE D&apos;ESSAYAGE VIRTUEL</span>
          <h3>Essayer un costume sur votre photo</h3>
          <p>
            Importez votre portrait ou prenez un selfie pour visualiser nos costumes croisés « Le Diplomate », smokings et ensembles Safari directement sur vous.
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
          <h3>Connaître votre taille exacte (44 à 60)</h3>
          <p>
            Renseignez votre taille, votre poids et votre silhouette : notre algorithme tailleur détermine votre coupe idéale avec 95 % de précision.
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
            Offrez un costume croisé ou un coffret chemise &amp; soie sans risque de vous tromper de taille, avec retouche ourlet 30 min incluse.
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
              « Le costume Safari Sahélien beige sable est ma tenue favorite du vendredi. Léger, respirant sous la chaleur de Dakar et d&apos;une prestance remarquable. »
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
          De la coupe croisée <span>« Le Diplomate »</span> aux réceptions de gala, une allure souveraine façonnée pour vous.
        </p>
      </section>
    </main>
  )
}
