'use client'

import Image from 'next/image'
import React, { useMemo, useState } from 'react'
import {
  Search,
  CheckCircle2,
  Truck,
  Scissors,
  Gift,
  Briefcase,
  MapPin,
  Clock,
  ShoppingBag,
  Sparkles,
  Calendar,
  ArrowUpRight,
  ShieldCheck,
  PhoneCall,
  Users,
  Award,
  Check,
} from 'lucide-react'
import {
  AMPA_WHATSAPP_DISPLAY,
  DAKAR_ZONES,
  formatPrice,
  getWhatsAppUrl,
} from '@/lib/products'
import { useStore } from './store-context'
import { BrandLogo } from './brand-logo'
import { WhatsAppIcon } from './site-shell'

type GiftCardTier = {
  amount: number
  title: string
  shortLabel: string
  badge?: string
  summary: string
  bonus: string
}

const GIFT_CARD_TIERS: GiftCardTier[] = [
  {
    amount: 35000,
    title: 'Écrin Sartorial',
    shortLabel: 'Coffret Chemise & Soie',
    summary: 'Couvre 1 Coffret Prestige (Chemise Coton Égyptien + Cravate Soie + Pochette + Boutons).',
    bonus: 'Écrin rigide & carte calligraphiée offerts',
  },
  {
    amount: 50000,
    title: 'Privilège Élégance',
    shortLabel: 'Participation Libre',
    summary: 'Participation libre à l’achat d’un costume, d’un manteau ou d’accessoires au showroom.',
    bonus: 'Livraison Express 24h Dakar offerte',
  },
  {
    amount: 80000,
    title: 'Édition Présidentielle',
    shortLabel: 'Costume 2 Pièces',
    badge: 'POPULAIRE',
    summary: 'Couvre 100 % d’un Costume 2 Pièces Super 200’s ou d’un Costume Safari Sahélien.',
    bonus: 'Retouche ourlet 30 min + Housse AMPA offertes',
  },
  {
    amount: 95000,
    title: 'Édition Le Diplomate',
    shortLabel: 'Costume Croisé 2×1',
    badge: 'SIGNATURE',
    summary: 'Couvre 100 % du Costume Croisé « Le Diplomate » en laine vierge Super 200’s.',
    bonus: 'Ourlet 30 min + Pochette soie + Livraison VIP 24h',
  },
  {
    amount: 125000,
    title: 'Édition Gala & Souverain',
    shortLabel: 'Smoking ou 3 Pièces',
    badge: 'VIP',
    summary: 'Couvre 100 % d’un Smoking de Gala revers satin ou d’un Costume 3 Pièces VIP.',
    bonus: 'Nœud papillon soie + Essayage privé offerts',
  },
  {
    amount: 150000,
    title: 'Carte Noire Impériale',
    shortLabel: 'Vestiaire Complet',
    badge: 'PRESTIGE',
    summary: 'Tenue intégrale : Costume Croisé ou 3 Pièces + Chemise + Cravate + Accessoires.',
    bonus: '+15 000 FCFA de bonus accessoires offerts',
  },
]

const APPOINTMENT_MOTIFS = [
  { id: 'essayage', label: 'Essayage privé showroom', detail: 'Salon dédié · Conseil coupe & tissu' },
  { id: 'taille', label: 'Conseil taille & coloris', detail: 'Aide immédiate avant commande' },
  { id: 'ourlet', label: 'Retouche ourlet 30 min', detail: 'Prise de mesures maître tailleur' },
  { id: 'express', label: 'Livraison express Dakar', detail: 'Expédition sous 3h à 12h' },
]

const APPOINTMENT_SLOTS = [
  'Aujourd’hui (matin)',
  'Aujourd’hui (après-midi)',
  'Demain (matin)',
  'Demain (après-midi)',
  'Ce samedi',
]

const CORPORATE_RANGES = [
  { label: 'Costumes 2 Pièces « Le Présidentiel »', unit: 80000, tag: 'Exécutif' },
  { label: 'Costumes Croisés « Le Diplomate »', unit: 95000, tag: 'Signature' },
  { label: 'Costumes 3 Pièces & Manteaux', unit: 115000, tag: 'Prestige' },
  { label: 'Smokings de Gala « Le Souverain »', unit: 125000, tag: 'Marié & Gala' },
]

function computeOrderStepIndex(status?: string): number {
  const s = (status || '').toLowerCase()
  if (s.includes('livrée')) return 4
  if (s.includes('livraison')) return 3
  if (s.includes('atelier') || s.includes('ourlet') || s.includes('retouche')) return 2
  return 1
}

export function ContactExperience() {
  const { orders, addToCart, addCorporateLead } = useStore()

  // 1. Private Salon Appointment / Direct Concierge
  const [motif, setMotif] = useState(APPOINTMENT_MOTIFS[0].label)
  const [slot, setSlot] = useState(APPOINTMENT_SLOTS[1])
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientNote, setClientNote] = useState('')
  const [rdvConfirmed, setRdvConfirmed] = useState(false)

  // 2. Order Tracking
  const [trackInput, setTrackInput] = useState('')
  const [trackedRef, setTrackedRef] = useState<string | null>(null)

  // 3. Corporate / Wedding Quote Calculator
  const [groupType, setGroupType] = useState<'Corporate Dress Plan' | 'Cortège Mariage & Témoins'>(
    'Corporate Dress Plan'
  )
  const [groupCount, setGroupCount] = useState(6)
  const [groupRangeIdx, setGroupRangeIdx] = useState(1)
  const [orgName, setOrgName] = useState('')
  const [orgPhone, setOrgPhone] = useState('')
  const [leadSaved, setLeadSaved] = useState(false)

  // 4. Gift Card Builder
  const [gcAmount, setGcAmount] = useState(95000)
  const [gcRecipient, setGcRecipient] = useState('')
  const [gcSender, setGcSender] = useState('')
  const [gcMessage, setGcMessage] = useState(
    'Pour célébrer votre élégance avec tout le savoir-faire de la Maison AMPA Dakar.'
  )

  const activeTier = useMemo(
    () => GIFT_CARD_TIERS.find((t) => t.amount === gcAmount) ?? GIFT_CARD_TIERS[3],
    [gcAmount]
  )

  const matchedOrder = useMemo(() => {
    if (trackedRef) {
      return (
        orders.find((o) => o.orderNumber.toLowerCase() === trackedRef.toLowerCase()) ?? null
      )
    }
    return orders[0] ?? null
  }, [orders, trackedRef])

  const activeStepIdx = computeOrderStepIndex(matchedOrder?.status)

  const selectedRange = CORPORATE_RANGES[groupRangeIdx] ?? CORPORATE_RANGES[1]
  const discountRate = groupCount >= 10 ? 0.2 : groupCount >= 6 ? 0.15 : groupCount >= 3 ? 0.1 : 0
  const rawGroupTotal = groupCount * selectedRange.unit
  const estimatedGroupTotal = Math.round(rawGroupTotal * (1 - discountRate))
  const groupSavings = rawGroupTotal - estimatedGroupTotal

  const waAppointmentText = [
    `Bonjour *Maison AMPA Boutique Dakar*,`,
    `Je souhaite réserver / échanger avec la Conciergerie :`,
    `• Objet : *${motif}*`,
    `• Créneau souhaité : *${slot}*`,
    ...(clientName ? [`• Nom : ${clientName}`] : []),
    ...(clientPhone ? [`• Téléphone : ${clientPhone}`] : []),
    ...(clientNote ? [`• Précision : ${clientNote}`] : []),
  ].join('\n')

  const waCorporateText = [
    `Bonjour *Maison AMPA Boutique Dakar*,`,
    `Je souhaite recevoir un devis *${groupType}* :`,
    `• Organisation / Événement : *${orgName || 'À préciser'}*`,
    ...(orgPhone ? [`• Contact : ${orgPhone}`] : []),
    `• Gamme souhaitée : ${selectedRange.label}`,
    `• Quantité : *${groupCount} tenues*`,
    `• Estimation (-${Math.round(discountRate * 100)}%) : *${formatPrice(estimatedGroupTotal)}*`,
  ].join('\n')

  const waGiftCardText = [
    `Bonjour *Maison AMPA Boutique Dakar*,`,
    `Je souhaite commander une *Carte Cadeau Digitale AMPA* :`,
    `• Édition : *${activeTier.title}* (*${formatPrice(gcAmount)}*)`,
    `• Privilège inclus : ${activeTier.bonus}`,
    `• Pour : *${gcRecipient || 'À préciser'}*`,
    `• De la part de : *${gcSender || 'À préciser'}*`,
    `• Dédicace : « ${gcMessage} »`,
  ].join('\n')

  const handleSaveCorporateLead = () => {
    if (orgName.trim()) {
      addCorporateLead({
        id: `CORP-${Math.floor(200 + Math.random() * 800)}`,
        type: groupType,
        organization: orgName.trim(),
        contactPhone: orgPhone.trim() || AMPA_WHATSAPP_DISPLAY,
        collection: `${selectedRange.label} (${formatPrice(selectedRange.unit)})`,
        quantity: groupCount,
        estimatedTotal: estimatedGroupTotal,
        createdAt: new Date().toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        status: 'Nouveau',
      })
      setLeadSaved(true)
      window.setTimeout(() => setLeadSaved(false), 3500)
    }
  }

  const handleAddGiftCardToCart = () => {
    addToCart({
      slug: 'coffret-accessoires-souverain-chemise-cravate',
      name: `Carte Cadeau « ${activeTier.title} » — ${formatPrice(gcAmount)}`,
      reference: `GC-${gcAmount / 1000}K`,
      image: '/ampa-accessories.png',
      colorName: `Pour : ${gcRecipient || 'Invité Prestige'}`,
      colorHex: '#d4a853',
      size: 'Valable 12 mois',
      formulaLabel: `De : ${gcSender || 'Vous'} · ${activeTier.bonus}`,
      unitPrice: gcAmount,
      hemRequested: true,
      hemLengthCm: 'Ourlet offert au bénéficiaire',
      quantity: 1,
    })
  }

  return (
    <div className="concierge-shell">
      {/* =================================================================
          1. ARCHITECTURAL SALON HERO — DEEP EMERALD & BRASS EDITORIAL
         ================================================================= */}
      <section className="concierge-hero">
        <div className="concierge-hero-grid-bg" aria-hidden="true" />
        <div className="concierge-hero-inner">
          <div className="concierge-hero-copy">
            <div className="concierge-status-line">
              <span className="concierge-live-badge">
                <i />
                SHOWROOM DAKAR · OUVERT LUN–SAM, 09H30–20H30
              </span>
            </div>

            <h1>
              La Conciergerie.
              <em>Votre salon privé à Dakar.</em>
            </h1>

            <p className="concierge-hero-lead">
              Essayage privé au showroom, ajustement d&apos;ourlet en 30 minutes par notre maître tailleur, cortèges de mariage ou commande express livrée dans la journée : notre équipe vous répond directement.
            </p>

            <div className="concierge-hero-actions">
              <a
                href={getWhatsAppUrl(
                  'Bonjour Maison AMPA Dakar, je souhaite échanger avec un conseiller sartorial.'
                )}
                target="_blank"
                rel="noreferrer"
                className="concierge-btn-gold"
              >
                <WhatsAppIcon size={18} />
                <span>Écrire au showroom ({AMPA_WHATSAPP_DISPLAY})</span>
                <ArrowUpRight size={16} />
              </a>

              <a href="#rendez-vous" className="concierge-btn-ghost">
                <Calendar size={16} />
                <span>Réserver un créneau</span>
              </a>
            </div>

            {/* Quick Service Anchors */}
            <nav className="concierge-jump-bar" aria-label="Services de conciergerie">
              <a href="#rendez-vous">
                <Calendar size={14} /> Salon privé
              </a>
              <a href="#suivi">
                <Truck size={14} /> Suivi commande
              </a>
              <a href="#corporate">
                <Briefcase size={14} /> Entreprises &amp; Mariages
              </a>
              <a href="#cartes-cadeaux">
                <Gift size={14} /> Carte Cadeau
              </a>
            </nav>
          </div>

          {/* Right: Editorial Atelier Portrait Frame */}
          <div className="concierge-hero-visual">
            <div className="concierge-portrait-frame">
              <Image
                src="/ampa-diplomate.png"
                alt="Salon Privé Maison AMPA Boutique Dakar"
                fill
                priority
                sizes="(max-width: 900px) 100vw, 42vw"
              />
              <div className="concierge-portrait-scrim" />
              <div className="concierge-portrait-dossier">
                <span className="concierge-dossier-kicker">ATELIER &amp; SHOWROOM</span>
                <strong>Médina / Plateau · Dakar</strong>
                <div className="concierge-dossier-facts">
                  <span>
                    <Scissors size={13} /> Ourlet 30 min sur place
                  </span>
                  <span>
                    <Truck size={13} /> Express 3h–24h
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. PRIVATE SALON BOOKING & SHOWROOM DOSSIER (#rendez-vous)
         ================================================================= */}
      <section id="rendez-vous" className="concierge-section">
        <div className="concierge-section-head">
          <div>
            <span className="concierge-kicker">RENDEZ-VOUS &amp; SHOWROOM DAKAR</span>
            <h2>Prendre rendez-vous ou être rappelé</h2>
          </div>
          <p className="concierge-head-note">
            Réponse humaine en quelques minutes sur WhatsApp · Essayage sans obligation d&apos;achat.
          </p>
        </div>

        <div className="concierge-salon-grid">
          {/* Left: Showroom Dossier & Dakar Delivery Zones */}
          <aside className="concierge-dossier-card">
            <div className="concierge-dossier-block">
              <div className="concierge-icon-badge">
                <MapPin size={18} />
              </div>
              <div>
                <small>ADRESSE SHOWROOM</small>
                <h3>Dakar Plateau / Médina</h3>
                <p>
                  Accueil privé pour vos essayages de costumes croisés, 3 pièces, smokings et manteaux avec cabine dédiée.
                </p>
              </div>
            </div>

            <div className="concierge-dossier-block">
              <div className="concierge-icon-badge">
                <Clock size={18} />
              </div>
              <div>
                <small>HORAIRES D&apos;OUVERTURE</small>
                <h3>Lundi – Samedi · 09h30 à 20h30</h3>
                <p>
                  Sur rendez-vous privé en soirée ou le dimanche pour les mariés et délégations.
                </p>
              </div>
            </div>

            <div className="concierge-dossier-block">
              <div className="concierge-icon-badge">
                <PhoneCall size={18} />
              </div>
              <div>
                <small>LIGNE DIRECTE &amp; WHATSAPP</small>
                <h3>{AMPA_WHATSAPP_DISPLAY}</h3>
                <p>Wave, Orange Money ou règlement en espèces à la livraison à Dakar.</p>
              </div>
            </div>

            <div className="concierge-zones-mini">
              <span className="concierge-zones-title">
                <Truck size={14} /> Délais Express Dakar &amp; Sénégal
              </span>
              <ul>
                {DAKAR_ZONES.slice(0, 4).map((z) => (
                  <li key={z.id}>
                    <span>{z.label.split('/')[0].trim()}</span>
                    <strong>{z.fee === 0 ? 'Offert' : formatPrice(z.fee)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right: Interactive 1-Minute Concierge Booking Desk */}
          <div className="concierge-booking-desk">
            <div className="concierge-field-group">
              <label className="concierge-label">1. Que souhaitez-vous organiser ?</label>
              <div className="concierge-motif-grid">
                {APPOINTMENT_MOTIFS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMotif(m.label)}
                    className={`concierge-motif-btn ${motif === m.label ? 'active' : ''}`}
                  >
                    <strong>{m.label}</strong>
                    <span>{m.detail}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="concierge-field-group">
              <label className="concierge-label">2. Créneau privilégié</label>
              <div className="concierge-slot-pills">
                {APPOINTMENT_SLOTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSlot(s)}
                    className={`concierge-slot-pill ${slot === s ? 'active' : ''}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="concierge-inputs-row">
              <label className="concierge-input-box">
                <span>Votre nom</span>
                <input
                  type="text"
                  placeholder="Ex: M. Mamadou Diallo"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </label>
              <label className="concierge-input-box">
                <span>Votre téléphone</span>
                <input
                  type="tel"
                  placeholder="Ex: +221 77 000 00 00"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                />
              </label>
            </div>

            <label className="concierge-input-box">
              <span>Modèle, taille ou occasion (optionnel)</span>
              <input
                type="text"
                placeholder="Ex: Costume croisé taille 52 pour un mariage samedi..."
                value={clientNote}
                onChange={(e) => setClientNote(e.target.value)}
              />
            </label>

            <div className="concierge-booking-footer">
              <a
                href={getWhatsAppUrl(waAppointmentText)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setRdvConfirmed(true)}
                className="concierge-wa-primary"
              >
                <WhatsAppIcon size={18} />
                <span>Confirmer ce créneau sur WhatsApp</span>
                <ArrowUpRight size={16} />
              </a>

              {rdvConfirmed && (
                <span className="concierge-confirm-note">
                  <CheckCircle2 size={14} /> Message prêt dans WhatsApp · Notre conseiller vous répond immédiatement.
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          3. LIVE ORDER & 30-MIN TAILOR TRACKER (#suivi)
         ================================================================= */}
      <section id="suivi" className="concierge-section">
        <div className="concierge-tracker-shell">
          <div className="concierge-tracker-header">
            <div>
              <span className="concierge-kicker light">SUIVI ATELIER &amp; LIVRAISON 24H</span>
              <h2>Où en est ma commande ?</h2>
            </div>

            <form
              className="concierge-tracker-form"
              onSubmit={(e) => {
                e.preventDefault()
                setTrackedRef(trackInput.trim() || orders[0]?.orderNumber || 'AMP-2026-8419')
              }}
            >
              <Search size={17} />
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Réf. commande (ex: AMP-2026-8419)"
                aria-label="Numéro de commande"
              />
              <button type="submit">Consulter</button>
            </form>
          </div>

          {/* Quick clickable sample refs */}
          {orders.length > 0 && (
            <div className="concierge-sample-refs">
              <span>Commandes récentes :</span>
              {orders.slice(0, 3).map((ord) => (
                <button
                  key={ord.orderNumber}
                  type="button"
                  className={matchedOrder?.orderNumber === ord.orderNumber ? 'active' : ''}
                  onClick={() => {
                    setTrackInput(ord.orderNumber)
                    setTrackedRef(ord.orderNumber)
                  }}
                >
                  {ord.orderNumber}
                </button>
              ))}
            </div>
          )}

          {matchedOrder ? (
            <div className="concierge-tracker-body">
              <div className="concierge-tracker-summary">
                <div>
                  <small>DOSSIER CLIENT</small>
                  <h3>
                    {matchedOrder.orderNumber} · {matchedOrder.customerName}
                  </h3>
                  <p>
                    {matchedOrder.zoneLabel} · Règlement : <strong>{matchedOrder.paymentMethod}</strong>
                  </p>
                </div>
                <div className="concierge-tracker-pill-wrap">
                  <span className="concierge-tracker-pill">
                    <CheckCircle2 size={14} /> {matchedOrder.status}
                  </span>
                  <strong>{formatPrice(matchedOrder.total)}</strong>
                </div>
              </div>

              <div className="concierge-timeline">
                {[
                  {
                    step: 1,
                    title: 'Commande validée',
                    desc: 'Pièce réservée au showroom Dakar.',
                  },
                  {
                    step: 2,
                    title: 'Ourlet Maître Tailleur',
                    desc: matchedOrder.hemStatus || 'Contrôle qualité & finitions (30 min).',
                  },
                  {
                    step: 3,
                    title: 'Coursier Express',
                    desc: 'En route vers votre quartier.',
                  },
                  {
                    step: 4,
                    title: 'Livrée sous housse',
                    desc: 'Remise en main propre AMPA.',
                  },
                ].map((item) => {
                  const state =
                    activeStepIdx > item.step
                      ? 'done'
                      : activeStepIdx === item.step
                        ? 'active'
                        : 'pending'
                  return (
                    <div key={item.step} className={`concierge-step ${state}`}>
                      <span className="concierge-step-dot">
                        {state === 'done' ? <Check size={13} /> : item.step}
                      </span>
                      <strong>{item.title}</strong>
                      <p>{item.desc}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="concierge-tracker-empty">
              <p>
                Aucune commande trouvée pour « <strong>{trackedRef}</strong> ». Vérifiez la référence reçue sur WhatsApp ou écrivez-nous directement.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* =================================================================
          4. CORPORATE DRESS PLAN & WEDDING CORTEGE (#corporate)
         ================================================================= */}
      <section id="corporate" className="concierge-section">
        <div className="concierge-section-head">
          <div>
            <span className="concierge-kicker">HABILLAGE D&apos;INSTITUTIONS &amp; CÉRÉMONIES</span>
            <h2>Corporate Dress Plan &amp; Cortèges Mariage</h2>
          </div>
          <div className="concierge-discount-strip">
            <span className={discountRate === 0.1 ? 'active' : ''}>3–5 tenues : -10 %</span>
            <span className={discountRate === 0.15 ? 'active' : ''}>6–9 tenues : -15 %</span>
            <span className={discountRate === 0.2 ? 'active' : ''}>10+ tenues : -20 %</span>
          </div>
        </div>

        <div className="concierge-corporate-layout">
          {/* Left Controls */}
          <div className="concierge-corporate-controls">
            <div className="concierge-mode-switch" role="tablist">
              {(['Corporate Dress Plan', 'Cortège Mariage & Témoins'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={groupType === t}
                  onClick={() => setGroupType(t)}
                  className={groupType === t ? 'active' : ''}
                >
                  {t === 'Corporate Dress Plan' ? <Briefcase size={15} /> : <Users size={15} />}
                  <span>{t}</span>
                </button>
              ))}
            </div>

            <div className="concierge-field-group">
              <label className="concierge-label">Gamme souhaitée</label>
              <div className="concierge-range-grid">
                {CORPORATE_RANGES.map((r, idx) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => setGroupRangeIdx(idx)}
                    className={`concierge-range-card ${groupRangeIdx === idx ? 'active' : ''}`}
                  >
                    <small>{r.tag}</small>
                    <strong>{r.label}</strong>
                    <span>{formatPrice(r.unit)} / tenue</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="concierge-slider-card">
              <div className="concierge-slider-top">
                <span>Nombre de tenues à habiller</span>
                <strong>{groupCount} tenues</strong>
              </div>
              <input
                type="range"
                min={2}
                max={30}
                value={groupCount}
                onChange={(e) => setGroupCount(Number(e.target.value))}
                className="concierge-range-slider"
              />
              <div className="concierge-slider-scale">
                <span>2</span>
                <span>10 (-20 %)</span>
                <span>20</span>
                <span>30</span>
              </div>
            </div>

            <div className="concierge-inputs-row">
              <label className="concierge-input-box">
                <span>Entreprise ou nom du marié</span>
                <input
                  type="text"
                  placeholder="Ex: Cabinet Diop & Associés / Mariage Ndiaye"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                />
              </label>
              <label className="concierge-input-box">
                <span>Téléphone de contact</span>
                <input
                  type="tel"
                  placeholder="+221 77 ..."
                  value={orgPhone}
                  onChange={(e) => setOrgPhone(e.target.value)}
                />
              </label>
            </div>
          </div>

          {/* Right Sovereign Quote Sheet */}
          <aside className="concierge-quote-card">
            <div className="concierge-quote-top">
              <span className="concierge-kicker light">{groupType.toUpperCase()}</span>
              <h3>Estimation Privilège</h3>
              <p>{selectedRange.label}</p>
            </div>

            <div className="concierge-quote-numbers">
              <div className="concierge-quote-row">
                <span>
                  {groupCount} × {formatPrice(selectedRange.unit)}
                </span>
                <span>{formatPrice(rawGroupTotal)}</span>
              </div>
              {discountRate > 0 && (
                <div className="concierge-quote-row savings">
                  <span>Remise groupe (-{Math.round(discountRate * 100)} %)</span>
                  <strong>- {formatPrice(groupSavings)}</strong>
                </div>
              )}
              <div className="concierge-quote-total">
                <span>Total estimé</span>
                <strong>{formatPrice(estimatedGroupTotal)}</strong>
              </div>
            </div>

            <ul className="concierge-quote-perks">
              <li>
                <Scissors size={14} /> Prise de mesures sur site à Dakar ou au showroom
              </li>
              <li>
                <Award size={14} /> Retouches d&apos;ourlets offertes pour tout le groupe
              </li>
              <li>
                <ShieldCheck size={14} /> Housses individuelles griffées &amp; livraison groupée
              </li>
            </ul>

            <a
              href={getWhatsAppUrl(waCorporateText)}
              target="_blank"
              rel="noreferrer"
              onClick={handleSaveCorporateLead}
              className="concierge-btn-gold full"
            >
              <WhatsAppIcon size={17} />
              <span>Recevoir ce devis sur WhatsApp</span>
              <ArrowUpRight size={15} />
            </a>

            {leadSaved && (
              <p className="concierge-saved-hint">
                <CheckCircle2 size={13} /> Demande enregistrée pour notre responsable groupes.
              </p>
            )}
          </aside>
        </div>
      </section>

      {/* =================================================================
          5. SIGNATURE METALLIC GIFT CARD STUDIO (#cartes-cadeaux)
         ================================================================= */}
      <section id="cartes-cadeaux" className="concierge-section">
        <div className="concierge-section-head">
          <div>
            <span className="concierge-kicker">L&apos;ART D&apos;OFFRIR · DIGITAL OU ÉCRIN PAPIER</span>
            <h2>Carte Cadeau Maison AMPA</h2>
          </div>
          <div className="concierge-gc-guarantees">
            <span>
              <Check size={13} /> Choix libre taille &amp; coloris
            </span>
            <span>
              <Check size={13} /> Ourlet 30 min offert
            </span>
            <span>
              <Check size={13} /> Valable 12 mois
            </span>
          </div>
        </div>

        <div className="concierge-gc-layout">
          {/* Left: Tactile Metallic Emerald & Gold Card */}
          <div className="concierge-gc-stage">
            <div className="concierge-metal-card">
              <div className="concierge-metal-sheen" aria-hidden="true" />
              <div className="concierge-metal-border">
                <div className="concierge-metal-top">
                  <BrandLogo variant="footer" href="" />
                  <div className="concierge-metal-value">
                    <span>{activeTier.title.toUpperCase()}</span>
                    <strong>{formatPrice(gcAmount)}</strong>
                  </div>
                </div>

                <p className="concierge-metal-quote">« {gcMessage} »</p>

                <div className="concierge-metal-bottom">
                  <div>
                    <small>OFFERT À</small>
                    <strong>{gcRecipient || 'M. Abdoulaye Sy'}</strong>
                  </div>
                  <div>
                    <small>DE LA PART DE</small>
                    <strong>{gcSender || 'Votre nom'}</strong>
                  </div>
                  <div className="concierge-metal-code">
                    <small>N° PRIVILÈGE</small>
                    <strong>AMPA-{gcAmount / 1000}K</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="concierge-gc-tier-note">
              <div className="concierge-gc-tier-note-head">
                <strong>{activeTier.title}</strong>
                <span>
                  <Sparkles size={13} /> {activeTier.bonus}
                </span>
              </div>
              <p>{activeTier.summary}</p>
            </div>
          </div>

          {/* Right: Tier Picker & Dedication */}
          <div className="concierge-gc-controls">
            <div className="concierge-field-group">
              <label className="concierge-label">Choisissez le montant</label>
              <div className="concierge-gc-tiers">
                {GIFT_CARD_TIERS.map((tier) => (
                  <button
                    key={tier.amount}
                    type="button"
                    onClick={() => setGcAmount(tier.amount)}
                    className={`concierge-gc-tier-btn ${gcAmount === tier.amount ? 'active' : ''}`}
                  >
                    <div className="concierge-gc-tier-top">
                      <strong>{formatPrice(tier.amount)}</strong>
                      {tier.badge && <em>{tier.badge}</em>}
                    </div>
                    <span>{tier.shortLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="concierge-inputs-row">
              <label className="concierge-input-box">
                <span>Pour (bénéficiaire)</span>
                <input
                  type="text"
                  placeholder="Nom du destinataire"
                  value={gcRecipient}
                  onChange={(e) => setGcRecipient(e.target.value)}
                />
              </label>
              <label className="concierge-input-box">
                <span>De la part de</span>
                <input
                  type="text"
                  placeholder="Votre nom ou entreprise"
                  value={gcSender}
                  onChange={(e) => setGcSender(e.target.value)}
                />
              </label>
            </div>

            <label className="concierge-input-box">
              <span>Message calligraphié sur la carte</span>
              <input
                type="text"
                value={gcMessage}
                onChange={(e) => setGcMessage(e.target.value)}
                placeholder="Votre mot personnalisé..."
              />
            </label>

            <div className="concierge-gc-actions">
              <button
                type="button"
                className="concierge-cart-primary"
                onClick={handleAddGiftCardToCart}
              >
                <ShoppingBag size={17} />
                <span>Ajouter au panier · {formatPrice(gcAmount)}</span>
              </button>

              <a
                href={getWhatsAppUrl(waGiftCardText)}
                target="_blank"
                rel="noreferrer"
                className="concierge-wa-circle"
                title="Commander cette carte cadeau sur WhatsApp"
                aria-label="Commander cette carte cadeau sur WhatsApp"
              >
                <WhatsAppIcon size={20} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
