import type { Product } from './products'

export type GalleryViewSlide = {
  id: string
  label: string
  src: string
  scale: number
  origin: string
}

/**
 * Construit les différentes vues / angles / zooms sartoriaux d'un costume
 * pour permettre au client de scroller horizontalement sur chaque pièce :
 * 1. Vue d'ensemble (et vues portées / buste additionnelles si présentes)
 * 2. Détail Col, Revers & Épaule tailleur
 * 3. Détail Coupe, Boutonnage & Poches
 * 4. Détail Pantalon, Plis & Ceinture Gurkha
 */
export function buildProductViews(
  product: Product,
  activeColor?: Product['colors'][number]
): GalleryViewSlide[] {
  const primarySrc = activeColor?.image || product.image
  const extraImages = (activeColor?.images || []).filter((img) => img && img !== primarySrc)

  const isBuste =
    product.presentation === 'buste' || primarySrc.includes('ampa-buste-')

  if (product.collectionTag === 'chemises-accessoires') {
    return [
      { id: 'full', label: 'Coffret Complet', src: primarySrc, scale: 1, origin: '50% 50%' },
      { id: 'collar', label: 'Col & Cravate Soie', src: primarySrc, scale: 1.75, origin: '50% 28%' },
      { id: 'details', label: 'Boutons & Finitions', src: primarySrc, scale: 1.85, origin: '50% 72%' },
    ]
  }

  const slides: GalleryViewSlide[] = [
    {
      id: 'ensemble',
      label: isBuste ? 'Vue Buste Complète' : 'Allure Complète',
      src: primarySrc,
      scale: 1,
      origin: '50% 20%',
    },
  ]

  extraImages.forEach((imgSrc, idx) => {
    const extraIsBuste = imgSrc.includes('ampa-buste-')
    slides.push({
      id: `alt-${idx}`,
      label: extraIsBuste ? 'Exposition Buste' : 'Allure Portée',
      src: imgSrc,
      scale: 1,
      origin: '50% 20%',
    })
  })

  slides.push(
    {
      id: 'lapel-collar',
      label: 'Col, Revers & Drap',
      src: primarySrc,
      scale: isBuste ? 1.88 : 1.95,
      origin: isBuste ? '50% 23%' : '50% 20%',
    },
    {
      id: 'torso-buttons',
      label: 'Coupe & Boutonnage',
      src: primarySrc,
      scale: isBuste ? 1.92 : 1.9,
      origin: isBuste ? '50% 53%' : '50% 46%',
    },
    {
      id: 'trousers-finish',
      label: isBuste ? 'Pantalon & Boucle Gurkha' : 'Tombé du Pantalon',
      src: primarySrc,
      scale: isBuste ? 2.08 : 1.85,
      origin: isBuste ? '50% 89%' : '50% 78%',
    }
  )

  return slides
}
