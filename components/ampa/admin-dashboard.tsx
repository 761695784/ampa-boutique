'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useMemo, useState } from 'react'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Scissors,
  Gift,
  Settings,
  Plus,
  Search,
  Edit3,
  Trash2,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Truck,
  RotateCcw,
  Upload,
  X,
  TrendingUp,
  Briefcase,
  Download,
  Sparkles,
  Eye,
  Star,
  Archive,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Loader2,
} from 'lucide-react'
import type {
  CoatLengthCode,
  Product,
  ProductStatus,
  ProductSubcategory,
  ProductVariant,
  StoreSettings,
  VariantAvailability,
} from '@/lib/products'
import {
  DAKAR_ZONES,
  formatPrice,
  defaultFormulas,
  AMPA_WHATSAPP_DISPLAY,
  buildVariantsFromSimple,
  configureWhatsApp,
} from '@/lib/products'
import { colorKey } from '@/lib/catalog'
import { useStore, type OrderStatus, type OrderRecord } from './store-context'
import { BrandLogo } from './brand-logo'
import { WhatsAppIcon } from './site-shell'

type AdminTab = 'overview' | 'products' | 'orders' | 'tailor' | 'giftcards' | 'settings'
type EditorStep = 'identity' | 'media' | 'stock'

const STUDIO_IMAGES = [
  { label: 'Buste Manteau Camel', src: '/ampa-buste-manteau-camel.jpg' },
  { label: 'Buste Manteau Noir', src: '/ampa-buste-manteau-noir.jpg' },
  { label: 'Buste Manteau Bordeaux', src: '/ampa-buste-manteau-bordeaux.jpg' },
  { label: 'Buste 3P Carreaux Gris', src: '/ampa-buste-3pieces-carreaux-gris.jpg' },
  { label: 'Buste Droit Marine', src: '/ampa-buste-droit-marine.jpg' },
  { label: 'Buste Droit Noir', src: '/ampa-buste-droit-noir.jpg' },
  { label: 'Buste Droit Anthracite', src: '/ampa-buste-droit-anthracite.jpg' },
  { label: 'Buste Droit Gris Perle', src: '/ampa-buste-droit-gris.jpg' },
  { label: 'Buste Droit Émeraude', src: '/ampa-buste-droit-emeraude.jpg' },
  { label: 'Buste Droit Tabac', src: '/ampa-buste-droit-tabac.jpg' },
  { label: 'Buste Droit Bordeaux', src: '/ampa-buste-droit-bordeaux.jpg' },
  { label: 'Buste Croisé Indigo', src: '/ampa-buste-croise-indigo.jpg' },
  { label: 'Buste Croisé Gris', src: '/ampa-buste-croise-gris.jpg' },
  { label: 'Buste Croisé Rayé', src: '/ampa-buste-croise-raye.jpg' },
  { label: 'Buste Croisé Bordeaux', src: '/ampa-buste-croise-bordeaux.jpg' },
  { label: 'Buste Croisé Espresso', src: '/ampa-buste-croise-espresso.jpg' },
  { label: 'Buste Col Mao Noir/Or', src: '/ampa-buste-mao-noir-or.jpg' },
  { label: 'Buste Lin Sable', src: '/ampa-buste-lin-sable.jpg' },
  { label: 'Buste Safari Émeraude', src: '/ampa-buste-safari-emeraude.jpg' },
  { label: 'Buste Safari Taupe', src: '/ampa-buste-safari-taupe.jpg' },
  { label: 'Look Croisé Indigo', src: '/ampa-look-croise-indigo.jpg' },
  { label: 'Look Smoking Ivoire', src: '/ampa-look-smoking-ivoire.jpg' },
  { label: 'Look Safari Émeraude', src: '/ampa-look-safari-emeraude.jpg' },
  { label: 'Le Diplomate Olive', src: '/ampa-hero.png' },
  { label: 'Le Diplomate Tabac', src: '/ampa-diplomate.png' },
  { label: 'Costume Bleu Nuit', src: '/ampa-suit.png' },
  { label: '3 Pièces Gris Perle', src: '/ampa-three-piece.png' },
  { label: 'Smoking Gala Noir', src: '/ampa-smoking.png' },
  { label: 'Safari Beige Sable', src: '/ampa-safari.png' },
  { label: 'Manteau Long Camel', src: '/ampa-coat.png' },
  { label: 'Coffret Accessoires', src: '/ampa-accessories.png' },
]

const COLLECTION_OPTIONS: {
  tag: ProductSubcategory
  label: string
  category: 'costumes' | 'manteaux'
}[] = [
  { tag: 'croises', label: 'Costumes Croisés', category: 'costumes' },
  { tag: 'deux-trois-pieces', label: 'Costumes 2 & 3 Pièces', category: 'costumes' },
  { tag: 'col-mao-ceremonie', label: 'Col Mao & Cérémonie', category: 'costumes' },
  { tag: 'smokings-gala', label: 'Smokings & Gala', category: 'costumes' },
  { tag: 'manteaux-blazers', label: 'Manteaux & Blazers', category: 'manteaux' },
  { tag: 'safari-sahelien', label: 'Costumes Safari', category: 'manteaux' },
  { tag: 'chemises-accessoires', label: 'Accessoires', category: 'manteaux' },
]

const ORDER_STATUSES: OrderStatus[] = [
  'En attente',
  'Confirmée · Préparation atelier & retouche',
  'Atelier · Ourlet 30 min en cours',
  'En cours de livraison Dakar',
  'Livrée',
  'Annulée',
]

const TAB_META: Record<AdminTab, { eyebrow: string; title: string; subtitle: string }> = {
  overview: {
    eyebrow: 'PILOTAGE MAISON AMPA · DAKAR',
    title: 'Tableau de bord.',
    subtitle: 'Catalogue publié en direct, mises en avant Accueil et suivi atelier.',
  },
  products: {
    eyebrow: 'GESTION DU CATALOGUE · MOBILE-FIRST',
    title: 'Costumes & Manteaux.',
    subtitle: 'Créez en brouillon, importez vos photos, réglez vos prix FCFA et votre stock Dakar.',
  },
  orders: {
    eyebrow: 'LOGISTIQUE & CONCIERGERIE',
    title: 'Commandes & Livraisons.',
    subtitle: 'Pilotez les expéditions à Dakar et notifiez vos clients en un clic sur WhatsApp.',
  },
  tailor: {
    eyebrow: 'MAÎTRE TAILLEUR · SERVICE 30 MIN',
    title: 'Atelier & Ourlets.',
    subtitle: 'Suivi des pantalons livrés sans ourlet à ajuster avant remise au coursier.',
  },
  giftcards: {
    eyebrow: 'PRIVILÈGES & ÉVÉNEMENTS',
    title: 'Cartes Cadeaux & Corporate.',
    subtitle: 'Émission de cartes digitales AMPA et suivi des devis mariages & institutions.',
  },
  settings: {
    eyebrow: 'RÉGLAGES BOUTIQUE',
    title: 'WhatsApp, Délais & Sauvegarde.',
    subtitle: 'Numéro WhatsApp officiel, délai « Sur commande » et export du catalogue.',
  },
}

const STATUS_LABELS: Record<ProductStatus, string> = {
  published: 'Publié',
  draft: 'Brouillon',
  archived: 'Archivé',
}

function getStatusTone(status: string): 'emerald' | 'gold' | 'muted' {
  const s = status.toLowerCase()
  if (
    s.includes('livrée') ||
    s.includes('terminé') ||
    s.includes('validé') ||
    s.includes('active') ||
    s === 'published'
  ) {
    return 'emerald'
  }
  if (s.includes('annulée') || s.includes('utilisée') || s === 'archived') {
    return 'muted'
  }
  return 'gold'
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function AdminDashboard({
  initialAdminProducts = [],
  initialSettings,
  storageMode = 'local',
}: {
  initialAdminProducts?: Product[]
  initialSettings?: StoreSettings
  storageMode?: 'local' | 'remote'
}) {
  const {
    allProducts: contextProducts,
    upsertProduct: upsertStoreProduct,
    deleteProduct: deleteStoreProduct,
    orders,
    recordOrder,
    updateOrderStatus,
    updateOrderHemStatus,
    deleteOrder,
    giftCards,
    addGiftCard,
    toggleGiftCardStatus,
    corporateLeads,
    updateCorporateLeadStatus,
  } = useStore()

  const [adminProducts, setAdminProducts] = useState<Product[]>(
    initialAdminProducts.length > 0 ? initialAdminProducts : contextProducts
  )
  const [activeTab, setActiveTab] = useState<AdminTab>('products')
  const [productQuery, setProductQuery] = useState('')
  const [productStatusFilter, setProductStatusFilter] = useState<'all' | ProductStatus | 'featured'>('all')
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null)

  // Order search & status filter
  const [orderQuery, setOrderQuery] = useState('')
  const [orderFilter, setOrderFilter] = useState<'all' | 'active' | 'tailor' | 'delivered'>('all')

  // Product Add/Edit Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isNewProduct, setIsNewProduct] = useState(false)
  const [editorStep, setEditorStep] = useState<EditorStep>('identity')
  const [sizesInput, setSizesInput] = useState('46, 48, 50, 52, 54, 56, 58')
  const [selectedColorIdx, setSelectedColorIdx] = useState(0)
  const [colorNameInput, setColorNameInput] = useState('')
  const [colorHexInput, setColorHexInput] = useState('#4a5240')

  // Settings form state
  const [whatsappInput, setWhatsappInput] = useState(
    initialSettings?.whatsappNumber || '221784211649'
  )
  const [onOrderDelayInput, setOnOrderDelayInput] = useState(
    initialSettings?.onOrderDelay || '10 à 15 jours'
  )

  // Manual Order Modal State
  const [newOrderModal, setNewOrderModal] = useState(false)
  const [moName, setMoName] = useState('')
  const [moPhone, setMoPhone] = useState('')
  const [moProductSlug, setMoProductSlug] = useState(adminProducts[0]?.slug || '')
  const [moSize, setMoSize] = useState('50')
  const [moHem, setMoHem] = useState(true)
  const [moHemCm, setMoHemCm] = useState('103')
  const [moPayment, setMoPayment] = useState<'Wave' | 'Orange Money' | 'Paiement à la livraison'>('Wave')
  const [moZone, setMoZone] = useState(DAKAR_ZONES[0].label)

  // New Gift Card Form State
  const [newGcAmount, setNewGcAmount] = useState(95000)
  const [newGcRecipient, setNewGcRecipient] = useState('')
  const [newGcSender, setNewGcSender] = useState('')

  const showToast = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone })
    window.setTimeout(() => setToast((curr) => (curr?.text === text ? null : curr)), 4000)
  }

  // Computed KPIs
  const publishedCount = useMemo(
    () => adminProducts.filter((p) => (p.status ?? 'published') === 'published').length,
    [adminProducts]
  )
  const draftCount = useMemo(
    () => adminProducts.filter((p) => p.status === 'draft').length,
    [adminProducts]
  )
  const featuredCount = useMemo(
    () => adminProducts.filter((p) => p.featured && (p.status ?? 'published') === 'published').length,
    [adminProducts]
  )

  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'Annulée').reduce((sum, o) => sum + o.total, 0),
    [orders]
  )
  const activeOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'Livrée' && o.status !== 'Annulée').length,
    [orders]
  )
  const tailorQueue = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.items.some((i) => i.hemRequested) ||
          (o.hemStatus && o.hemStatus !== 'Standard (sans ourlet)')
      ),
    [orders]
  )
  const pendingHemsCount = useMemo(
    () => tailorQueue.filter((o) => o.hemStatus !== 'Ourlet terminé').length,
    [tailorQueue]
  )

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase()
    return adminProducts.filter((p) => {
      const status = p.status ?? 'published'
      const matchStatus =
        productStatusFilter === 'all'
          ? true
          : productStatusFilter === 'featured'
            ? Boolean(p.featured)
            : status === productStatusFilter
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        (p.supplierReference && p.supplierReference.toLowerCase().includes(q)) ||
        (p.collectionLabel && p.collectionLabel.toLowerCase().includes(q))
      return matchStatus && matchQ
    })
  }, [adminProducts, productQuery, productStatusFilter])

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase()
    return orders.filter((o) => {
      const matchFilter =
        orderFilter === 'all'
          ? true
          : orderFilter === 'active'
            ? o.status !== 'Livrée' && o.status !== 'Annulée'
            : orderFilter === 'tailor'
              ? o.status.includes('Atelier') || o.items.some((i) => i.hemRequested)
              : o.status === 'Livrée'
      const matchQ =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      return matchFilter && matchQ
    })
  }, [orders, orderQuery, orderFilter])

  // Persist a product via Next.js server API (ready for future Laravel REST API)
  const persistProduct = async (product: Product, successMessage?: string) => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product }),
      })
      const data = await res.json()
      if (!res.ok || !data.product) {
        throw new Error(data.error || 'Échec de la sauvegarde')
      }
      const saved = data.product as Product
      setAdminProducts((prev) => {
        const exists = prev.some((p) => p.slug === saved.slug)
        return exists ? prev.map((p) => (p.slug === saved.slug ? saved : p)) : [saved, ...prev]
      })
      if ((saved.status ?? 'published') === 'published') {
        upsertStoreProduct(saved)
      } else {
        deleteStoreProduct(saved.slug)
      }
      if (successMessage) showToast(successMessage, 'ok')
      return saved
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de sauvegarde', 'err')
      return null
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteProduct = async (slug: string, name: string) => {
    if (!window.confirm(`Supprimer définitivement « ${name} » ?`)) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/products?slug=${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Suppression impossible')
      setAdminProducts((prev) => prev.filter((p) => p.slug !== slug))
      deleteStoreProduct(slug)
      showToast(`« ${name} » supprimé.`, 'ok')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de suppression', 'err')
    } finally {
      setSaving(false)
    }
  }

  const handleResetCatalog = async () => {
    if (!window.confirm('Réinitialiser le catalogue de démonstration par défaut ?')) return
    setSaving(true)
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      })
      const data = await res.json()
      if (res.ok && Array.isArray(data.products)) {
        setAdminProducts(data.products)
        showToast('Catalogue réinitialisé avec succès.', 'ok')
      }
    } finally {
      setSaving(false)
    }
  }

  const quickToggleStatus = async (prod: Product, nextStatus: ProductStatus) => {
    await persistProduct(
      { ...prod, status: nextStatus },
      nextStatus === 'published'
        ? `« ${prod.name} » est maintenant publié sur la boutique.`
        : nextStatus === 'draft'
          ? `« ${prod.name} » basculé en brouillon.`
          : `« ${prod.name} » archivé (retiré de la boutique).`
    )
  }

  const quickToggleFeatured = async (prod: Product) => {
    const nextFeatured = !prod.featured
    await persistProduct(
      {
        ...prod,
        featured: nextFeatured,
        featuredOrder: nextFeatured ? prod.featuredOrder || 1 : undefined,
      },
      nextFeatured
        ? `« ${prod.name} » mis à la une sur l'accueil.`
        : `« ${prod.name} » retiré de la une (repli auto actif).`
    )
  }

  const openCreateProduct = () => {
    const nextNum = String(adminProducts.length + 1).padStart(3, '0')
    setIsNewProduct(true)
    setEditorStep('identity')
    setSelectedColorIdx(0)
    const initialSizes = ['46', '48', '50', '52', '54', '56', '58']
    setSizesInput(initialSizes.join(', '))
    const baseProd: Product = {
      slug: `nouvelle-piece-ampa-${nextNum}`,
      name: '',
      subtitle: 'Coupe structurée · Laine Super 200’s',
      reference: `AMPA-C-${nextNum}`,
      supplierReference: '',
      status: 'draft',
      category: 'costumes',
      collectionTag: 'croises',
      collectionLabel: 'Costumes Croisés',
      presentation: 'buste',
      badge: 'NOUVEAUTÉ',
      fabric: 'Laine Vierge Super 200’s',
      cut: 'Coupe Croisée',
      image: '/ampa-buste-croise-indigo.jpg',
      colors: [
        {
          id: 'nuance-1',
          name: 'Bleu Indigo',
          hex: '#1c2a44',
          image: '/ampa-buste-croise-indigo.jpg',
          images: ['/ampa-buste-croise-indigo.jpg'],
        },
      ],
      sizes: initialSizes,
      price: 95000,
      formulas: defaultFormulas,
      availability: 'available',
      deliveryTime: 'Livraison Express 24h à Dakar',
      onOrderDelay: onOrderDelayInput,
      description:
        'Pièce sélectionnée par Maison AMPA Dakar. Présentée sur buste tailleur, livrée avec réserve d’ourlet et housse griffée.',
      unhemmedNote: true,
      featured: false,
      featuredOrder: 1,
      heroTagline: '',
    }
    baseProd.variants = buildVariantsFromSimple(baseProd)
    setEditingProduct(baseProd)
  }

  const openEditProduct = (prod: Product) => {
    setIsNewProduct(false)
    setEditorStep('identity')
    setSelectedColorIdx(0)
    const sizes = prod.sizes.length > 0 ? prod.sizes : ['48', '50', '52', '54']
    setSizesInput(sizes.join(', '))
    const colorsWithGallery = prod.colors.map((c, i) => {
      const mainImg = c.image || prod.image
      const imgs = c.images?.length ? [...c.images] : [mainImg]
      if (!imgs.includes(mainImg)) imgs.unshift(mainImg)
      return {
        ...c,
        id: c.id || slugify(c.name) || `color-${i + 1}`,
        image: mainImg,
        images: imgs,
      }
    })
    const cloned: Product = {
      ...prod,
      status: prod.status ?? 'published',
      colors: colorsWithGallery,
      variants: prod.variants?.length ? [...prod.variants] : buildVariantsFromSimple({ ...prod, colors: colorsWithGallery }),
    }
    setEditingProduct(cloned)
  }

  // Synchronise les variantes quand le prix de base, les tailles ou les coloris changent
  const syncProductVariants = (
    draft: Product,
    sizeList: string[],
    overrideBasePrice?: number | null
  ): ProductVariant[] => {
    const basePrice = overrideBasePrice !== undefined ? overrideBasePrice : draft.price
    const formulas = draft.formulas?.length ? draft.formulas : defaultFormulas
    const existing = draft.variants ?? []
    const next: ProductVariant[] = []

    for (const c of draft.colors) {
      const cId = colorKey(c)
      for (const f of formulas) {
        const delta = f.priceDelta ?? 0
        for (const sz of sizeList) {
          const prev = existing.find((v) => v.color === cId && v.formula === f.id && v.size === sz)
          const computedPrice =
            basePrice !== null && typeof basePrice === 'number' && basePrice > 0
              ? basePrice + delta
              : prev?.price ?? null
          next.push({
            color: cId,
            formula: f.id,
            size: sz,
            price: computedPrice,
            availability: prev?.availability ?? 'in_stock',
            localStock: prev?.localStock ?? (prev?.availability === 'on_order' ? 0 : 2),
            supplierQty: prev?.supplierQty ?? 10,
          })
        }
      }
    }
    return next
  }

  const updateVariantStatusForColorSize = (
    cId: string,
    sz: string,
    availability: VariantAvailability,
    localStock?: number
  ) => {
    if (!editingProduct) return
    const nextStock =
      localStock !== undefined
        ? Math.max(0, localStock)
        : availability === 'in_stock'
          ? 2
          : 0
    const nextAvail: VariantAvailability =
      localStock !== undefined
        ? localStock > 0
          ? 'in_stock'
          : availability === 'in_stock'
            ? 'on_order'
            : availability
        : availability

    setEditingProduct((prev) => {
      if (!prev) return null
      const baseVariants = prev.variants?.length
        ? prev.variants
        : syncProductVariants(prev, prev.sizes)
      return {
        ...prev,
        variants: baseVariants.map((v) =>
          v.color === cId && v.size === sz
            ? { ...v, availability: nextAvail, localStock: nextStock }
            : v
        ),
      }
    })
  }

  const handleUploadRealPhoto = async (file: File) => {
    if (!file || !editingProduct) return
    setUploadingPhoto(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('reference', editingProduct.reference || 'ampa')
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error || 'Upload refusé')
      addImageToActiveColor(data.url, true)
      showToast('Photo importée et renommée AMPA.', 'ok')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur d’envoi photo', 'err')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const addImageToActiveColor = (src: string, makePrimary = false) => {
    setEditingProduct((prev) => {
      if (!prev) return null
      const idx = Math.min(selectedColorIdx, prev.colors.length - 1)
      const nextColors = prev.colors.map((c, i) => {
        if (i !== idx) return c
        const existing = c.images?.length ? [...c.images] : c.image ? [c.image] : []
        const deduped = existing.filter((u) => u !== src)
        const updatedGallery = makePrimary ? [src, ...deduped] : [...deduped, src]
        return {
          ...c,
          image: makePrimary ? src : c.image || src,
          images: updatedGallery,
        }
      })
      return {
        ...prev,
        image: idx === 0 && makePrimary ? src : nextColors[0]?.image || prev.image,
        colors: nextColors,
      }
    })
  }

  const moveGalleryImage = (imgIdx: number, dir: -1 | 1) => {
    setEditingProduct((prev) => {
      if (!prev) return null
      const cIdx = Math.min(selectedColorIdx, prev.colors.length - 1)
      const nextColors = prev.colors.map((c, i) => {
        if (i !== cIdx) return c
        const list = [...(c.images?.length ? c.images : c.image ? [c.image] : [])]
        const target = imgIdx + dir
        if (target < 0 || target >= list.length) return c
        ;[list[imgIdx], list[target]] = [list[target], list[imgIdx]]
        return { ...c, image: list[0], images: list }
      })
      return {
        ...prev,
        image: nextColors[0]?.image || prev.image,
        colors: nextColors,
      }
    })
  }

  const setPrimaryGalleryImage = (src: string) => {
    setEditingProduct((prev) => {
      if (!prev) return null
      const cIdx = Math.min(selectedColorIdx, prev.colors.length - 1)
      const nextColors = prev.colors.map((c, i) => {
        if (i !== cIdx) return c
        const list = [src, ...(c.images || []).filter((u) => u !== src)]
        return { ...c, image: src, images: list }
      })
      return {
        ...prev,
        image: cIdx === 0 ? src : prev.image,
        colors: nextColors,
      }
    })
  }

  const removeGalleryImage = (src: string) => {
    setEditingProduct((prev) => {
      if (!prev) return null
      const cIdx = Math.min(selectedColorIdx, prev.colors.length - 1)
      const nextColors = prev.colors.map((c, i) => {
        if (i !== cIdx) return c
        const remaining = (c.images || []).filter((u) => u !== src)
        if (remaining.length === 0) return c
        return { ...c, image: remaining[0], images: remaining }
      })
      return {
        ...prev,
        image: nextColors[0]?.image || prev.image,
        colors: nextColors,
      }
    })
  }

  const saveEditingProduct = async (forcedStatus?: ProductStatus) => {
    if (!editingProduct || !editingProduct.name.trim()) {
      showToast('Veuillez saisir le nom du modèle.', 'err')
      return null
    }
    const cleanSlug = isNewProduct
      ? `${slugify(editingProduct.name)}-${slugify(editingProduct.reference)}`
      : editingProduct.slug

    const colOption =
      COLLECTION_OPTIONS.find((c) => c.tag === editingProduct.collectionTag) ?? COLLECTION_OPTIONS[0]

    const parsedSizes = sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const finalSizes = parsedSizes.length > 0 ? parsedSizes : ['48', '50', '52', '54']

    const nextStatus = forcedStatus ?? editingProduct.status ?? 'draft'
    const variants = syncProductVariants(
      { ...editingProduct, sizes: finalSizes },
      finalSizes,
      editingProduct.price
    )

    const payload: Product = {
      ...editingProduct,
      slug: cleanSlug,
      status: nextStatus,
      category: colOption.category,
      collectionLabel: colOption.label,
      sizes: finalSizes,
      image: editingProduct.colors[0]?.image || editingProduct.image,
      variants,
      onOrderDelay: onOrderDelayInput,
      unhemmedNote: colOption.category === 'costumes',
    }

    const saved = await persistProduct(
      payload,
      nextStatus === 'published'
        ? `« ${payload.name} » publié en direct sur la boutique !`
        : `Brouillon « ${payload.name} » enregistré.`
    )
    if (saved) {
      setIsNewProduct(false)
      setEditingProduct(saved)
    }
    return saved
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsappNumber: whatsappInput,
          onOrderDelay: onOrderDelayInput,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      configureWhatsApp(data.settings.whatsappNumber)
      showToast('Réglages boutique enregistrés et publiés.', 'ok')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erreur de sauvegarde', 'err')
    } finally {
      setSaving(false)
    }
  }

  const handleCreateManualOrder = (e: React.FormEvent) => {
    e.preventDefault()
    const prod = adminProducts.find((p) => p.slug === moProductSlug) ?? adminProducts[0]
    if (!prod) return
    const unitPrice = (prod.price ?? 90000) + (moHem ? 3000 : 0)
    const orderNumber = `AMP-2026-${Math.floor(1000 + Math.random() * 9000)}`
    const newOrder: OrderRecord = {
      orderNumber,
      createdAt: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      customerName: moName || 'Client Showroom Dakar',
      customerPhone: moPhone || '+221 77 000 00 00',
      zoneLabel: moZone,
      paymentMethod: moPayment,
      items: [
        {
          id: `mo-${Date.now()}`,
          slug: prod.slug,
          name: prod.name,
          reference: prod.reference,
          image: prod.image,
          colorName: prod.colors[0]?.name || 'Standard',
          colorHex: prod.colors[0]?.hex || '#0e291e',
          size: moSize,
          formulaLabel: 'Commande Showroom / Directe',
          unitPrice,
          hemRequested: moHem,
          hemLengthCm: moHem ? moHemCm : undefined,
          quantity: 1,
        },
      ],
      subtotal: unitPrice,
      deliveryFee: moZone.includes('Showroom') ? 0 : 2500,
      total: unitPrice + (moZone.includes('Showroom') ? 0 : 2500),
      status: moHem ? 'Atelier · Ourlet 30 min en cours' : 'Confirmée · Préparation atelier & retouche',
      hemStatus: moHem ? 'À retoucher' : 'Standard (sans ourlet)',
    }
    recordOrder(newOrder)
    setNewOrderModal(false)
    setMoName('')
    setMoPhone('')
  }

  const handleCreateGiftCard = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGcRecipient.trim()) return
    const code = `AMPA-${Math.round(newGcAmount / 1000)}K-${Math.floor(1000 + Math.random() * 9000)}`
    addGiftCard({
      code,
      title: `Carte Privilège ${formatPrice(newGcAmount)}`,
      amount: newGcAmount,
      recipient: newGcRecipient.trim(),
      sender: newGcSender.trim() || 'Showroom AMPA Dakar',
      createdAt: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Active',
    })
    setNewGcRecipient('')
    setNewGcSender('')
  }

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      store: 'AMPA Boutique Dakar',
      settings: { whatsappNumber: whatsappInput, onOrderDelay: onOrderDelayInput },
      products: adminProducts,
      orders,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ampa-catalogue-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const buildCustomerWhatsAppLink = (order: OrderRecord) => {
    const cleanPhone = order.customerPhone.replace(/[^\d]/g, '')
    const text = `Bonjour ${order.customerName}, ici Maison AMPA Boutique Dakar. Point sur votre commande *${order.orderNumber}* :\n• Statut : *${order.status}*\n• Total : ${formatPrice(order.total)}\n\nMerci de votre confiance.`
    return `https://wa.me/${cleanPhone || '221784211649'}?text=${encodeURIComponent(text)}`
  }

  const activeMeta = TAB_META[activeTab]
  const activeColor = editingProduct
    ? editingProduct.colors[Math.min(selectedColorIdx, editingProduct.colors.length - 1)] ??
      editingProduct.colors[0]
    : null
  const activeColorGallery = activeColor
    ? activeColor.images?.length
      ? activeColor.images
      : activeColor.image
        ? [activeColor.image]
        : []
    : []
  const parsedEditorSizes = sizesInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  return (
    <div className="admin-shell">
      {/* Toast Notification */}
      {toast && (
        <div className={`admin-toast ${toast.tone}`} role="status">
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Fermer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div>
          <div className="admin-sidebar-top">
            <BrandLogo variant="footer" href="/" />
            <span className="admin-live-pill">
              <i className="admin-live-dot" />
              {storageMode === 'remote' ? 'API LARAVEL LIVE' : 'ESPACE COMMERÇANT'}
            </span>
          </div>

          <nav className="admin-nav" aria-label="Navigation administration">
            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <span className="admin-nav-left">
                <Package size={17} />
                <span>Catalogue</span>
              </span>
              <em className="admin-nav-count">{adminProducts.length}</em>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <span className="admin-nav-left">
                <LayoutDashboard size={17} />
                <span>Tableau de bord</span>
              </span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <span className="admin-nav-left">
                <ShoppingBag size={17} />
                <span>Commandes</span>
              </span>
              <em className="admin-nav-count">{orders.length}</em>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'tailor' ? 'active' : ''}`}
              onClick={() => setActiveTab('tailor')}
            >
              <span className="admin-nav-left">
                <Scissors size={17} />
                <span>Ourlets 30 min</span>
              </span>
              {pendingHemsCount > 0 && <em className="admin-nav-count gold">{pendingHemsCount}</em>}
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'giftcards' ? 'active' : ''}`}
              onClick={() => setActiveTab('giftcards')}
            >
              <span className="admin-nav-left">
                <Gift size={17} />
                <span>Cartes &amp; Devis</span>
              </span>
            </button>

            <button
              type="button"
              className={`admin-nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <span className="admin-nav-left">
                <Settings size={17} />
                <span>Réglages</span>
              </span>
            </button>
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <Link href="/" className="admin-storefront-link">
            <span>Ouvrir la boutique</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-copy">
            <span className="admin-eyebrow-pill">{activeMeta.eyebrow}</span>
            <h1>{activeMeta.title}</h1>
            <p>{activeMeta.subtitle}</p>
          </div>

          <div className="admin-topbar-actions">
            <Link href="/" className="admin-action-btn secondary">
              <span>Voir la boutique</span>
              <ArrowUpRight size={15} />
            </Link>
            <button
              type="button"
              className="admin-action-btn primary"
              onClick={openCreateProduct}
            >
              <Plus size={16} />
              <span>Ajouter une pièce</span>
            </button>
          </div>
        </header>

        {/* 1. PRODUCTS CATALOG TAB (Default for daily merchant use) */}
        {activeTab === 'products' && (
          <section className="admin-panel">
            <div className="admin-toolbar admin-toolbar-mobile">
              <div className="admin-search-box">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Nom, réf. AMPA ou code fournisseur..."
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                />
              </div>

              <div className="admin-status-pills">
                {[
                  { id: 'all', label: `Tout (${adminProducts.length})` },
                  { id: 'published', label: `Publiés (${publishedCount})` },
                  { id: 'draft', label: `Brouillons (${draftCount})` },
                  { id: 'featured', label: `À la une (${featuredCount})` },
                  { id: 'archived', label: 'Archivés' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`admin-pill-tab ${productStatusFilter === f.id ? 'active' : ''}`}
                    onClick={() => setProductStatusFilter(f.id as typeof productStatusFilter)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-products-grid">
              {filteredProducts.map((prod) => {
                const status: ProductStatus = prod.status ?? 'published'
                const inStockSizes = (prod.variants ?? []).filter((v) => v.availability === 'in_stock')
                const uniqueStockSizes = new Set(inStockSizes.map((v) => v.size)).size
                return (
                  <article key={prod.slug} className={`admin-product-card status-${status}`}>
                    <div className="admin-prod-thumb">
                      <Image
                        src={prod.image}
                        alt={prod.name}
                        fill
                        sizes="(max-width: 780px) 120px, 110px"
                      />
                      {prod.featured && (
                        <span className="admin-prod-badge" title="Mis en avant sur l'accueil">
                          ★ #{prod.featuredOrder ?? 1}
                        </span>
                      )}
                    </div>

                    <div className="admin-prod-body">
                      <div className="admin-prod-top">
                        <small>
                          {prod.reference} · {prod.collectionLabel}
                        </small>
                        <span className={`admin-status-badge ${getStatusTone(status)}`}>
                          {STATUS_LABELS[status]}
                        </span>
                      </div>

                      <h3>{prod.name}</h3>

                      <div className="admin-prod-price-row">
                        <strong className="admin-prod-price">
                          {formatPrice(prod.price) ?? 'Prix à définir'}
                        </strong>
                        {prod.supplierReference && (
                          <span className="admin-supplier-tag" title="Référence fournisseur (privée)">
                            Fourn. {prod.supplierReference}
                          </span>
                        )}
                      </div>

                      <div className="admin-prod-meta">
                        <span>
                          {uniqueStockSizes > 0
                            ? `${uniqueStockSizes} tailles Dakar`
                            : 'Sur commande'}
                        </span>
                        <div className="admin-prod-swatches">
                          {prod.colors.slice(0, 5).map((c) => (
                            <i
                              key={colorKey(c)}
                              title={c.name}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                          {prod.colors.length > 5 && <small>+{prod.colors.length - 5}</small>}
                        </div>
                      </div>

                      <div className="admin-prod-actions">
                        <button
                          type="button"
                          onClick={() => openEditProduct(prod)}
                          className="admin-edit-btn"
                        >
                          <Edit3 size={13} />
                          <span>Modifier</span>
                        </button>

                        <Link
                          href={`/produit/${prod.slug}${status !== 'published' ? '?preview=1' : ''}`}
                          target="_blank"
                          className="admin-view-btn"
                          title="Prévisualiser la fiche client"
                          aria-label={`Prévisualiser ${prod.name}`}
                        >
                          <Eye size={14} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => quickToggleFeatured(prod)}
                          className={`admin-view-btn ${prod.featured ? 'is-starred' : ''}`}
                          title={
                            prod.featured
                              ? 'Retirer de la une Accueil'
                              : 'Mettre en avant sur l’accueil'
                          }
                          aria-label="Mettre à la une"
                        >
                          <Star size={14} fill={prod.featured ? 'currentColor' : 'none'} />
                        </button>

                        {status !== 'published' ? (
                          <button
                            type="button"
                            onClick={() => quickToggleStatus(prod, 'published')}
                            className="admin-mini-btn publish-btn"
                            title="Publier sur la boutique"
                          >
                            Publier
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => quickToggleStatus(prod, 'archived')}
                            className="admin-view-btn"
                            title="Archiver (masquer de la boutique)"
                            aria-label="Archiver"
                          >
                            <Archive size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.slug, prod.name)}
                          className="admin-del-btn"
                          title="Supprimer"
                          aria-label={`Supprimer ${prod.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {/* 2. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="admin-section-stack">
            <section className="admin-kpi-grid">
              <div className="admin-kpi-card highlight">
                <div className="kpi-head">
                  <span>Pièces publiées</span>
                  <span className="kpi-icon-box">
                    <Package size={16} />
                  </span>
                </div>
                <strong>{publishedCount} pièces</strong>
                <small>{draftCount} brouillon(s) · {featuredCount} à la une Accueil</small>
              </div>

              <div className="admin-kpi-card">
                <div className="kpi-head">
                  <span>Chiffre d&apos;Affaires</span>
                  <TrendingUp size={18} />
                </div>
                <strong>{formatPrice(totalRevenue)}</strong>
                <small>Sur {orders.length} commandes</small>
              </div>

              <div className="admin-kpi-card">
                <div className="kpi-head">
                  <span>Commandes en cours</span>
                  <Truck size={18} />
                </div>
                <strong>{activeOrdersCount}</strong>
                <small>Livraisons Dakar &amp; retraits</small>
              </div>

              <div className="admin-kpi-card">
                <div className="kpi-head">
                  <span>File Maître Tailleur</span>
                  <Scissors size={18} />
                </div>
                <strong>{pendingHemsCount} ourlets</strong>
                <small>Retouche express 30 min</small>
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <span className="eyebrow">PILOTAGE DE LA PAGE D&apos;ACCUEIL</span>
                  <h2>Pièces actuellement à la une ({featuredCount})</h2>
                </div>
                <button
                  type="button"
                  className="admin-action-btn secondary"
                  onClick={() => {
                    setProductStatusFilter('featured')
                    setActiveTab('products')
                  }}
                >
                  Gérer la une →
                </button>
              </div>
              <div className="admin-orders-mini-list">
                {adminProducts
                  .filter((p) => p.featured && (p.status ?? 'published') === 'published')
                  .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
                  .map((p) => (
                    <div key={p.slug} className="admin-mini-order">
                      <div>
                        <strong>
                          #{p.featuredOrder ?? 1} · {p.name}
                        </strong>
                        <span>
                          {p.reference} · {p.collectionLabel} · {formatPrice(p.price)}
                        </span>
                      </div>
                      <div className="admin-mini-order-right">
                        <button
                          type="button"
                          className="admin-mini-btn"
                          onClick={() => openEditProduct(p)}
                        >
                          Modifier
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        )}

        {/* 3. ORDERS TAB */}
        {activeTab === 'orders' && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="N° commande, nom client ou téléphone..."
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                />
              </div>

              <div className="admin-toolbar-right">
                <select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value as typeof orderFilter)}
                >
                  <option value="all">Toutes les commandes</option>
                  <option value="active">En cours</option>
                  <option value="tailor">Avec retouche ourlet</option>
                  <option value="delivered">Livrées</option>
                </select>
                <button
                  type="button"
                  className="admin-action-btn primary"
                  onClick={() => setNewOrderModal(true)}
                >
                  <Plus size={15} /> Nouvelle commande
                </button>
              </div>
            </div>

            <div className="admin-orders-list">
              {filteredOrders.map((ord) => (
                <article key={ord.orderNumber} className="admin-order-card">
                  <div className="admin-order-top">
                    <div>
                      <span className="admin-order-num">{ord.orderNumber}</span>
                      <span className="admin-order-date">
                        <Clock size={12} /> {ord.createdAt}
                      </span>
                    </div>
                    <div className="admin-order-top-right">
                      <span className={`admin-status-badge ${getStatusTone(ord.status)}`}>
                        {ord.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteOrder(ord.orderNumber)}
                        className="admin-icon-danger"
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="admin-order-grid">
                    <div>
                      <small className="eyebrow">CLIENT &amp; LIVRAISON</small>
                      <strong>{ord.customerName}</strong>
                      <p>{ord.customerPhone}</p>
                      <p>{ord.zoneLabel}</p>
                      <span className="admin-pay-chip">{ord.paymentMethod}</span>
                    </div>

                    <div>
                      <small className="eyebrow">PIÈCES ({ord.items.length})</small>
                      {ord.items.map((item) => (
                        <div key={item.id} className="admin-order-item-line">
                          <strong>
                            {item.quantity}× {item.name}
                          </strong>
                          <span>
                            {item.colorName} · Taille <b>{item.size}</b>
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="admin-order-controls">
                      <strong className="admin-order-total">{formatPrice(ord.total)}</strong>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          updateOrderStatus(ord.orderNumber, e.target.value as OrderStatus)
                        }
                        className="admin-status-select"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <a
                        href={buildCustomerWhatsAppLink(ord)}
                        target="_blank"
                        rel="noreferrer"
                        className="admin-wa-notify-btn"
                      >
                        <WhatsAppIcon size={15} />
                        <span>Notifier sur WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 4. TAILOR TAB */}
        {activeTab === 'tailor' && (
          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <span className="eyebrow">SERVICE RETOUCHE EXPRESS 30 MIN</span>
                <h2>File d&apos;attente Ourlets ({tailorQueue.length})</h2>
              </div>
            </div>

            <div className="admin-tailor-grid">
              {tailorQueue.map((ord) => (
                <article key={ord.orderNumber} className="admin-tailor-card">
                  <div className="admin-tailor-top">
                    <span className="admin-order-num">{ord.orderNumber}</span>
                    <span className={`admin-status-badge ${getStatusTone(ord.hemStatus || '')}`}>
                      {ord.hemStatus || 'À retoucher'}
                    </span>
                  </div>
                  <h3>{ord.customerName}</h3>
                  <p className="admin-tailor-phone">
                    {ord.customerPhone} · {ord.zoneLabel}
                  </p>
                  <div className="admin-tailor-actions">
                    {(['À retoucher', 'En couture (30 min)', 'Ourlet terminé'] as const).map((hs) => (
                      <button
                        key={hs}
                        type="button"
                        onClick={() => updateOrderHemStatus(ord.orderNumber, hs)}
                        className={`admin-hem-step-btn ${ord.hemStatus === hs ? 'active' : ''}`}
                      >
                        {hs === 'Ourlet terminé' && <CheckCircle2 size={13} />}
                        <span>{hs}</span>
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 5. GIFT CARDS & CORPORATE TAB */}
        {activeTab === 'giftcards' && (
          <div className="admin-two-col">
            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <span className="eyebrow">CARTES CADEAUX DIGITALES</span>
                  <h2>Émettre &amp; Contrôler ({giftCards.length})</h2>
                </div>
              </div>
              <form onSubmit={handleCreateGiftCard} className="admin-gc-form">
                <div className="admin-gc-form-row">
                  <input
                    type="text"
                    placeholder="Bénéficiaire"
                    required
                    value={newGcRecipient}
                    onChange={(e) => setNewGcRecipient(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Offert par"
                    value={newGcSender}
                    onChange={(e) => setNewGcSender(e.target.value)}
                  />
                </div>
                <div className="admin-gc-form-row">
                  <select
                    value={newGcAmount}
                    onChange={(e) => setNewGcAmount(Number(e.target.value))}
                  >
                    <option value={50000}>50 000 FCFA</option>
                    <option value={80000}>80 000 FCFA</option>
                    <option value={95000}>95 000 FCFA</option>
                    <option value={125000}>125 000 FCFA</option>
                  </select>
                  <button type="submit" className="admin-action-btn primary">
                    <Sparkles size={14} /> Générer
                  </button>
                </div>
              </form>
              <div className="admin-orders-mini-list">
                {giftCards.map((gc) => (
                  <div key={gc.code} className="admin-mini-order">
                    <div>
                      <strong>{gc.code}</strong>
                      <span>
                        Pour {gc.recipient} · {formatPrice(gc.amount)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleGiftCardStatus(gc.code)}
                      className={`admin-status-badge ${getStatusTone(gc.status)}`}
                    >
                      {gc.status}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <span className="eyebrow">MARIAGES &amp; ENTREPRISES</span>
                  <h2>Devis Groupe ({corporateLeads.length})</h2>
                </div>
              </div>
              <div className="admin-orders-mini-list">
                {corporateLeads.map((lead) => (
                  <div key={lead.id} className="admin-mini-order">
                    <div>
                      <span className="eyebrow">{lead.type}</span>
                      <strong>{lead.organization}</strong>
                      <span>
                        {lead.quantity} tenues · {formatPrice(lead.estimatedTotal)}
                      </span>
                    </div>
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        updateCorporateLeadStatus(
                          lead.id,
                          e.target.value as 'Nouveau' | 'Mesures planifiées' | 'Validé'
                        )
                      }
                      className="admin-compact-select"
                    >
                      <option value="Nouveau">Nouveau</option>
                      <option value="Mesures planifiées">Mesures planifiées</option>
                      <option value="Validé">Validé</option>
                    </select>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 6. SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="admin-two-col">
            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <span className="eyebrow">BOUTIQUE EN DIRECT</span>
                  <h2>WhatsApp &amp; Délais</h2>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="admin-ai-config-card">
                <label className="admin-field">
                  <span>Numéro WhatsApp Boutique (utilisé sur tous les boutons)</span>
                  <input
                    type="text"
                    value={whatsappInput}
                    onChange={(e) => setWhatsappInput(e.target.value)}
                    placeholder="221784211649"
                  />
                </label>

                <label className="admin-field">
                  <span>Délai affiché pour les tailles « Sur commande »</span>
                  <input
                    type="text"
                    value={onOrderDelayInput}
                    onChange={(e) => setOnOrderDelayInput(e.target.value)}
                    placeholder="10 à 15 jours"
                  />
                </label>

                <div className="admin-ai-config-actions">
                  <button type="submit" disabled={saving} className="admin-action-btn primary">
                    {saving ? <Loader2 size={14} className="spin" /> : <CheckCircle2 size={14} />}
                    <span>Enregistrer les réglages</span>
                  </button>
                </div>
              </form>

              <div className="admin-security-note">
                <ShieldCheck size={16} />
                <p>
                  Les clés d&apos;essayage IA (`GEMINI_API_KEY`, `HF_TOKEN`) et la future connexion API Laravel (`AMPA_API_URL`) sont sécurisées côté serveur uniquement (`.env.local`) et ne sont jamais stockées dans le navigateur.
                </p>
              </div>

              <div className="admin-backup-actions">
                <button
                  type="button"
                  className="admin-action-btn secondary"
                  onClick={handleExportData}
                >
                  <Download size={15} />
                  <span>Exporter le catalogue (.JSON)</span>
                </button>
                <button
                  type="button"
                  className="admin-action-btn secondary"
                  onClick={handleResetCatalog}
                >
                  <RotateCcw size={15} />
                  <span>Réinitialiser démo</span>
                </button>
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <span className="eyebrow">COURSIERS EXPRESS 24H</span>
                  <h2>Zones &amp; Tarifs Dakar</h2>
                </div>
              </div>
              <div className="admin-orders-mini-list">
                {DAKAR_ZONES.map((z) => (
                  <div key={z.id} className="admin-mini-order">
                    <div>
                      <strong>{z.label}</strong>
                      <span>{z.delay}</span>
                    </div>
                    <span className="admin-status-badge emerald">
                      {z.fee === 0 ? 'Gratuit' : formatPrice(z.fee)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* MOBILE-FIRST 3-STEP PRODUCT CREATE / EDIT SHEET */}
      {editingProduct && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Éditeur produit AMPA">
          <div className="admin-modal-card admin-modal-wide">
            <div className="admin-modal-header">
              <div>
                <span className="admin-eyebrow-pill">
                  {isNewProduct
                    ? 'NOUVELLE PIÈCE (BROUILLON)'
                    : `${STATUS_LABELS[editingProduct.status ?? 'published'].toUpperCase()} · ${editingProduct.reference}`}
                </span>
                <h2>{editingProduct.name || 'Nouveau modèle'}</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingProduct(null)}
                aria-label="Fermer"
              >
                <X size={20} />
              </button>
            </div>

            {/* 3-Step Mobile Tab Switcher */}
            <div className="admin-editor-steps" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={editorStep === 'identity'}
                className={editorStep === 'identity' ? 'active' : ''}
                onClick={() => setEditorStep('identity')}
              >
                1. Fiche &amp; Prix FCFA
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editorStep === 'media'}
                className={editorStep === 'media' ? 'active' : ''}
                onClick={() => setEditorStep('media')}
              >
                2. Coloris &amp; Photos ({editingProduct.colors.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editorStep === 'stock'}
                className={editorStep === 'stock' ? 'active' : ''}
                onClick={() => setEditorStep('stock')}
              >
                3. Stock Dakar &amp; Accueil
              </button>
            </div>

            <div className="admin-modal-form">
              {/* STEP 1: IDENTITY, CATEGORY, DESCRIPTION, PRICE, REFS */}
              {editorStep === 'identity' && (
                <div className="admin-step-pane">
                  <div className="admin-form-grid">
                    <label className="admin-field">
                      <span>Nom commercial *</span>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        placeholder="Ex: Manteau Croisé « Le Souverain »"
                      />
                    </label>

                    <label className="admin-field">
                      <span>Prix de vente (FCFA) *</span>
                      <input
                        type="number"
                        step={500}
                        min={0}
                        value={editingProduct.price ?? ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            price: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        placeholder="Ex: 115000"
                      />
                    </label>

                    <label className="admin-field">
                      <span>Référence AMPA (publique) *</span>
                      <input
                        type="text"
                        required
                        value={editingProduct.reference}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, reference: e.target.value })
                        }
                        placeholder="AMPA-C-015"
                      />
                    </label>

                    <label className="admin-field">
                      <span>Réf. fournisseur (privée, jamais affichée)</span>
                      <input
                        type="text"
                        value={editingProduct.supplierReference || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            supplierReference: e.target.value,
                          })
                        }
                        placeholder="Ex: KP-3120 ou TY-1432"
                      />
                    </label>

                    <label className="admin-field">
                      <span>Collection</span>
                      <select
                        value={editingProduct.collectionTag}
                        onChange={(e) => {
                          const tag = e.target.value as ProductSubcategory
                          const match = COLLECTION_OPTIONS.find((c) => c.tag === tag)
                          setEditingProduct({
                            ...editingProduct,
                            collectionTag: tag,
                            collectionLabel: match?.label || editingProduct.collectionLabel,
                            category: match?.category || editingProduct.category,
                          })
                        }}
                      >
                        {COLLECTION_OPTIONS.map((c) => (
                          <option key={c.tag} value={c.tag}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="admin-field">
                      <span>Statut de publication</span>
                      <select
                        value={editingProduct.status ?? 'draft'}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            status: e.target.value as ProductStatus,
                          })
                        }
                      >
                        <option value="draft">Brouillon (invisible aux clients)</option>
                        <option value="published">Publié sur la boutique</option>
                        <option value="archived">Archivé (masqué)</option>
                      </select>
                    </label>

                    <label className="admin-field">
                      <span>Matière &amp; Drap</span>
                      <input
                        type="text"
                        value={editingProduct.fabric || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, fabric: e.target.value })
                        }
                        placeholder="Ex: 85% Laine Mérinos · 15% Cachemire"
                      />
                    </label>

                    <label className="admin-field">
                      <span>Badge (optionnel)</span>
                      <input
                        type="text"
                        value={editingProduct.badge || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, badge: e.target.value })
                        }
                        placeholder="Ex: NOUVEAUTÉ, SIGNATURE"
                      />
                    </label>

                    {editingProduct.collectionTag === 'manteaux-blazers' && (
                      <>
                        <label className="admin-field">
                          <span>Longueur du manteau (repère visuel)</span>
                          <select
                            value={editingProduct.coatLength || 'genou'}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                coatLength: e.target.value as CoatLengthCode,
                              })
                            }
                          >
                            <option value="mi-cuisse">Mi-cuisse (~88 cm)</option>
                            <option value="genou">Au genou (~102 cm)</option>
                            <option value="sous-genou">Sous le genou (~114 cm)</option>
                          </select>
                        </label>
                        <label className="admin-field">
                          <span>Longueur dos exacte (cm, optionnel)</span>
                          <input
                            type="number"
                            value={editingProduct.backLengthCm ?? ''}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                backLengthCm: e.target.value ? Number(e.target.value) : undefined,
                              })
                            }
                            placeholder="Ex: 102"
                          />
                        </label>
                      </>
                    )}
                  </div>

                  <label className="admin-field">
                    <span>Sous-titre / Coupe</span>
                    <input
                      type="text"
                      value={editingProduct.subtitle || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, subtitle: e.target.value })
                      }
                    />
                  </label>

                  <label className="admin-field">
                    <span>Description éditoriale</span>
                    <textarea
                      rows={3}
                      value={editingProduct.description}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, description: e.target.value })
                      }
                    />
                  </label>
                </div>
              )}

              {/* STEP 2: COLORS, UPLOAD PHOTO, PRIMARY IMAGE & GALLERY REORDER */}
              {editorStep === 'media' && activeColor && (
                <div className="admin-step-pane">
                  <div className="admin-field">
                    <span>Coloris de la fiche ({editingProduct.colors.length})</span>
                    <div className="admin-colors-list">
                      {editingProduct.colors.map((c, idx) => (
                        <div
                          key={colorKey(c) + idx}
                          className={`admin-color-chip selectable ${selectedColorIdx === idx ? 'active' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedColorIdx(idx)}
                            className="admin-color-chip-btn"
                          >
                            <i style={{ backgroundColor: c.hex }} />
                            <span>{c.name}</span>
                          </button>
                          {editingProduct.colors.length > 1 && (
                            <button
                              type="button"
                              aria-label={`Supprimer ${c.name}`}
                              onClick={() => {
                                const next = editingProduct.colors.filter((_, i) => i !== idx)
                                setSelectedColorIdx(0)
                                setEditingProduct({
                                  ...editingProduct,
                                  colors: next,
                                  image: next[0]?.image || editingProduct.image,
                                })
                              }}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="admin-add-color-row">
                      <input
                        type="text"
                        placeholder="Ajouter un coloris (ex: Bordeaux Grand Cru)"
                        value={colorNameInput}
                        onChange={(e) => setColorNameInput(e.target.value)}
                      />
                      <input
                        type="color"
                        value={colorHexInput}
                        onChange={(e) => setColorHexInput(e.target.value)}
                      />
                      <button
                        type="button"
                        className="admin-action-btn secondary"
                        onClick={() => {
                          if (!colorNameInput.trim()) return
                          const newColor = {
                            id: `${slugify(colorNameInput)}-${Date.now().toString().slice(-3)}`,
                            name: colorNameInput.trim(),
                            hex: colorHexInput,
                            image: editingProduct.image,
                            images: [editingProduct.image],
                          }
                          const nextColors = [...editingProduct.colors, newColor]
                          setEditingProduct({
                            ...editingProduct,
                            colors: nextColors,
                          })
                          setSelectedColorIdx(nextColors.length - 1)
                          setColorNameInput('')
                        }}
                      >
                        + Ajouter
                      </button>
                    </div>
                  </div>

                  {/* Galerie ordonnée du coloris actif */}
                  <div className="admin-field">
                    <span>
                      Galerie du coloris « {activeColor.name} » ({activeColorGallery.length} photo
                      {activeColorGallery.length > 1 ? 's' : ''})
                    </span>
                    <div className="admin-gallery-reorder-list">
                      {activeColorGallery.map((imgUrl, idx) => (
                        <div
                          key={`${imgUrl}-${idx}`}
                          className={`admin-gallery-item ${idx === 0 ? 'is-primary' : ''}`}
                        >
                          <div className="admin-gallery-thumb">
                            <Image src={imgUrl} alt={`Vue ${idx + 1}`} fill sizes="80px" />
                          </div>
                          <div className="admin-gallery-meta">
                            <strong>{idx === 0 ? 'Image principale' : `Vue n°${idx + 1}`}</strong>
                            <small>{imgUrl.split('/').pop()}</small>
                          </div>
                          <div className="admin-gallery-controls">
                            {idx > 0 && (
                              <button
                                type="button"
                                className="admin-mini-btn"
                                onClick={() => setPrimaryGalleryImage(imgUrl)}
                                title="Définir comme image principale"
                              >
                                Principale
                              </button>
                            )}
                            <button
                              type="button"
                              className="admin-mini-btn"
                              disabled={idx === 0}
                              onClick={() => moveGalleryImage(idx, -1)}
                              aria-label="Monter"
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              className="admin-mini-btn"
                              disabled={idx === activeColorGallery.length - 1}
                              onClick={() => moveGalleryImage(idx, 1)}
                              aria-label="Descendre"
                            >
                              <ArrowDown size={13} />
                            </button>
                            {activeColorGallery.length > 1 && (
                              <button
                                type="button"
                                className="admin-mini-btn danger"
                                onClick={() => removeGalleryImage(imgUrl)}
                                aria-label="Retirer"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Upload téléphone / PC + photothèque bustes AMPA */}
                  <div className="admin-field">
                    <span>Importer une photo (caméra / galerie téléphone) ou choisir un buste studio</span>
                    <div className="admin-image-picker-row">
                      <label className="admin-upload-tile">
                        {uploadingPhoto ? <Loader2 size={18} className="spin" /> : <Upload size={18} />}
                        <span>{uploadingPhoto ? 'Envoi…' : 'Photo téléphone'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            if (f) handleUploadRealPhoto(f)
                          }}
                        />
                      </label>

                      {STUDIO_IMAGES.map((img) => {
                        const isMain = activeColor.image === img.src
                        return (
                          <button
                            key={img.src}
                            type="button"
                            onClick={() => addImageToActiveColor(img.src, true)}
                            className={`admin-img-choice ${isMain ? 'selected' : ''}`}
                          >
                            <div className="admin-img-choice-thumb">
                              <Image src={img.src} alt={img.label} fill sizes="70px" />
                            </div>
                            <small>{img.label}</small>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: SIZES, LOCAL DAKAR STOCK VS SUPPLIER ON-ORDER, HOMEPAGE FEATURED */}
              {editorStep === 'stock' && activeColor && (
                <div className="admin-step-pane">
                  <label className="admin-field">
                    <span>Tailles proposées (séparées par des virgules : 44…64 ou S, M, L, XL)</span>
                    <input
                      type="text"
                      value={sizesInput}
                      onChange={(e) => setSizesInput(e.target.value)}
                    />
                  </label>

                  <div className="admin-field">
                    <span>
                      Stock local Dakar vs Disponibilité fournisseur — Coloris « {activeColor.name} »
                    </span>
                    <div className="admin-stock-color-switch">
                      {editingProduct.colors.map((c, idx) => (
                        <button
                          key={colorKey(c)}
                          type="button"
                          className={selectedColorIdx === idx ? 'active' : ''}
                          onClick={() => setSelectedColorIdx(idx)}
                        >
                          <i style={{ backgroundColor: c.hex }} />
                          {c.name}
                        </button>
                      ))}
                    </div>

                    <div className="admin-stock-matrix">
                      {parsedEditorSizes.map((sz) => {
                        const cId = colorKey(activeColor)
                        const existing = (editingProduct.variants ?? []).find(
                          (v) => v.color === cId && v.size === sz
                        )
                        const avail: VariantAvailability = existing?.availability ?? 'in_stock'
                        const localQty = existing?.localStock ?? (avail === 'in_stock' ? 2 : 0)

                        return (
                          <div key={sz} className="admin-stock-row">
                            <strong className="admin-stock-size">{sz}</strong>
                            <div className="admin-stock-mode-pills">
                              <button
                                type="button"
                                className={avail === 'in_stock' ? 'active in_stock' : ''}
                                onClick={() =>
                                  updateVariantStatusForColorSize(cId, sz, 'in_stock', Math.max(1, localQty))
                                }
                              >
                                Stock Dakar
                              </button>
                              <button
                                type="button"
                                className={avail === 'on_order' ? 'active on_order' : ''}
                                onClick={() => updateVariantStatusForColorSize(cId, sz, 'on_order', 0)}
                              >
                                Sur commande
                              </button>
                              <button
                                type="button"
                                className={avail === 'unavailable' ? 'active unavailable' : ''}
                                onClick={() =>
                                  updateVariantStatusForColorSize(cId, sz, 'unavailable', 0)
                                }
                              >
                                Rupture
                              </button>
                            </div>
                            <label className="admin-stock-qty-input">
                              <span>Qté Dakar</span>
                              <input
                                type="number"
                                min={0}
                                value={localQty}
                                onChange={(e) =>
                                  updateVariantStatusForColorSize(
                                    cId,
                                    sz,
                                    avail,
                                    Number(e.target.value || 0)
                                  )
                                }
                              />
                            </label>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Mise en avant Accueil */}
                  <div className="admin-featured-box">
                    <label className="admin-featured-toggle">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.featured)}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            featured: e.target.checked,
                            featuredOrder: e.target.checked
                              ? editingProduct.featuredOrder || 1
                              : undefined,
                          })
                        }
                      />
                      <div>
                        <strong>Mettre en avant sur la page d&apos;accueil (Hero)</strong>
                        <p>
                          Si cette pièce est dépubliée plus tard, l&apos;accueil bascule automatiquement sur la pièce mise en avant suivante.
                        </p>
                      </div>
                    </label>

                    {editingProduct.featured && (
                      <div className="admin-form-grid">
                        <label className="admin-field">
                          <span>Position dans le Hero (1 = ouverture)</span>
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={editingProduct.featuredOrder ?? 1}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                featuredOrder: Number(e.target.value) || 1,
                              })
                            }
                          />
                        </label>
                        <label className="admin-field">
                          <span>Accroche courte Hero (italique)</span>
                          <input
                            type="text"
                            value={editingProduct.heroTagline || ''}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                heroTagline: e.target.value,
                              })
                            }
                            placeholder="Ex: La ligne longue souveraine."
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Sticky Footer Actions: Preview, Save Draft, Publish */}
              <div className="admin-modal-footer admin-modal-footer-rich">
                <div className="admin-footer-left">
                  <button
                    type="button"
                    className="admin-action-btn secondary"
                    onClick={async () => {
                      const saved = await saveEditingProduct(editingProduct.status ?? 'draft')
                      if (saved) {
                        window.open(`/produit/${saved.slug}?preview=1`, '_blank', 'noopener')
                      }
                    }}
                    disabled={saving}
                  >
                    <Eye size={15} />
                    <span>Prévisualiser</span>
                  </button>
                </div>

                <div className="admin-footer-right">
                  <button
                    type="button"
                    className="admin-action-btn secondary"
                    disabled={saving}
                    onClick={async () => {
                      const saved = await saveEditingProduct('draft')
                      if (saved) setEditingProduct(null)
                    }}
                  >
                    Enregistrer brouillon
                  </button>
                  <button
                    type="button"
                    className="admin-action-btn primary"
                    disabled={saving}
                    onClick={async () => {
                      const saved = await saveEditingProduct('published')
                      if (saved) setEditingProduct(null)
                    }}
                  >
                    {saving ? <Loader2 size={15} className="spin" /> : <CheckCircle2 size={15} />}
                    <span>Publier en boutique</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL ORDER MODAL */}
      {newOrderModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="admin-modal-card">
            <div className="admin-modal-header">
              <div>
                <span className="admin-eyebrow-pill">COMMANDE SHOWROOM / WHATSAPP</span>
                <h2>Nouvelle commande</h2>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setNewOrderModal(false)}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateManualOrder} className="admin-modal-form">
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Nom du client *</span>
                  <input
                    type="text"
                    required
                    value={moName}
                    onChange={(e) => setMoName(e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Téléphone *</span>
                  <input
                    type="tel"
                    required
                    value={moPhone}
                    onChange={(e) => setMoPhone(e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Modèle</span>
                  <select
                    value={moProductSlug}
                    onChange={(e) => setMoProductSlug(e.target.value)}
                  >
                    {adminProducts.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name} ({formatPrice(p.price) ?? '—'})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="admin-field">
                  <span>Taille</span>
                  <input type="text" value={moSize} onChange={(e) => setMoSize(e.target.value)} />
                </label>
                <label className="admin-field">
                  <span>Zone livraison</span>
                  <select value={moZone} onChange={(e) => setMoZone(e.target.value)}>
                    {DAKAR_ZONES.map((z) => (
                      <option key={z.id} value={z.label}>
                        {z.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="admin-field">
                  <span>Paiement</span>
                  <select
                    value={moPayment}
                    onChange={(e) => setMoPayment(e.target.value as typeof moPayment)}
                  >
                    <option value="Wave">Wave</option>
                    <option value="Orange Money">Orange Money</option>
                    <option value="Paiement à la livraison">Paiement à la livraison</option>
                  </select>
                </label>
              </div>
              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-action-btn secondary"
                  onClick={() => setNewOrderModal(false)}
                >
                  Annuler
                </button>
                <button type="submit" className="admin-action-btn primary">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
