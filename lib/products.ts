export type ProductCategory = 'costumes' | 'manteaux' | 'smokings' | 'safari' | 'accessoires'

export type ProductSubcategory =
  | 'croises'
  | 'deux-trois-pieces'
  | 'col-mao-ceremonie'
  | 'smokings-gala'
  | 'safari-sahelien'
  | 'manteaux-blazers'
  | 'chemises-accessoires'

import {
  type ProductVariant,
  type VariantAvailability,
  colorKey,
  fromPrice,
  orderableSizes,
  orderableVariants,
  visibleColors,
} from './catalog'

export type { ProductVariant, VariantAvailability }

export type ProductFormula = {
  id: string
  label: string
  description?: string
  /** Uniquement pour les données de démonstration : avec l'API, chaque combinaison a son propre prix. */
  priceDelta?: number
}

export type ProductStatus = 'draft' | 'published' | 'archived'
export type CoatLengthCode = 'mi-cuisse' | 'genou' | 'sous-genou'

export type Product = {
  slug: string
  name: string
  subtitle?: string
  reference: string
  /** Référence fournisseur interne (ex. KP-3120, TY-1432) — visible uniquement en admin. */
  supplierReference?: string
  status?: ProductStatus
  category: 'costumes' | 'manteaux'
  collectionTag: ProductSubcategory
  collectionLabel: string
  presentation?: 'buste' | 'editorial'
  badge?: string
  fabric?: string
  cut?: string
  /** Longueur déclarée pour les manteaux (repère visuel sur la fiche produit). */
  coatLength?: CoatLengthCode
  backLengthCm?: number
  image: string
  colors: { id?: string; name: string; hex: string; image?: string; images?: string[] }[]
  /** Déduit des variantes : tailles commandables. */
  sizes: string[]
  /** Déduit des variantes : prix d'appel « dès … » (formule principale). */
  price: number | null
  /** Combinaisons coloris × formule × taille avec prix et disponibilité. Source de vérité. */
  variants?: ProductVariant[]
  /** Délai affiché pour les combinaisons « Sur commande » (réglage du back-office). */
  onOrderDelay?: string
  url?: string
  compareAtPrice?: number
  formula?: string[]
  formulas?: ProductFormula[]
  availability: 'to-confirm' | 'available'
  deliveryTime?: string
  description: string
  highlights?: string[]
  care?: string[]
  unhemmedNote?: boolean
  featured?: boolean
  /** Ordre d'apparition dans le Hero d'accueil (1, 2, 3…). */
  featuredOrder?: number
  /** Accroche éditoriale courte affichée en italique si la pièce est à la une. */
  heroTagline?: string
  bestSeller?: boolean
  updatedAt?: string
}

export const defaultFormulas: ProductFormula[] = [
  {
    id: 'piece-seule',
    label: 'Pièce seule (Standard)',
    priceDelta: 0,
    description: 'Veste et pantalon assortis avec housse de protection griffée AMPA.',
  },
  {
    id: 'pack-elegance',
    label: 'Pack Élégance (+ Chemise & Cravate Soie)',
    priceDelta: 15000,
    description: 'Inclut une chemise blanche en coton égyptien et une cravate en soie assortie.',
  },
  {
    id: 'pack-vip-ceremonie',
    label: 'Pack VIP Cérémonie Complet (+ Coffret Accessoires & Ourlet)',
    priceDelta: 25000,
    description: 'Chemise, coffret cravate + pochette + boutons de manchette et retouche ourlet prioritaire.',
  },
]

const demoProducts: Product[] = [
  {
    slug: 'costume-croise-le-diplomate-olive',
    name: 'Costume Croisé « Le Diplomate » Olive',
    subtitle: 'Coupe croisée 2×1 · Super 200’s 100 % Laine',
    reference: 'AM-101',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    badge: 'BEST-SELLER',
    fabric: "Super 200's · 100% Laine Vierge",
    cut: 'Coupe Croisée 2×1 Structurée',
    image: '/ampa-hero.png',
    colors: [
      { name: 'Vert Olive Impérial', hex: '#4a5240', image: '/ampa-hero.png' },
      { name: 'Marron Tabac', hex: '#6e472b', image: '/ampa-diplomate.png' },
      { name: 'Bleu Nuit Profond', hex: '#1c2838', image: '/ampa-suit.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58'],
    price: 95000,
    compareAtPrice: 115000,
    formula: [
      'Pièce seule (Standard)',
      'Pack Élégance (+ Chemise & Cravate Soie +15 000 FCFA)',
      'Pack VIP Cérémonie Complet (+25 000 FCFA)',
    ],
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Pièce signature du vestiaire AMPA inspirée des grandes maisons sartoriales. Ce costume croisé 2×1 en laine Super 200’s se distingue par ses larges revers en pointe surpiqués et son pantalon à pattes de serrage latérales réglables.',
    highlights: [
      'Tissu Super 200’s 100 % laine respirante adaptée au climat de Dakar',
      'Veste croisée 6 boutons (fermeture 2×1) à larges revers en pointe',
      'Pantalon d’inspiration napolitaine avec pattes de serrage latérales sans ceinture',
      'Livré avec réserve d’ourlet — retouche express en 30 min par notre maître tailleur',
    ],
    care: [
      'Nettoyage à sec uniquement chez un pressing spécialisé',
      'Repassage à la vapeur douce sur cintre large en bois',
      'Conserver dans sa housse respirante AMPA fournie',
    ],
    unhemmedNote: true,
    featured: true,
    featuredOrder: 1,
    heroTagline: 'L’autorité du croisé.',
    bestSeller: true,
  },
  {
    slug: 'costume-croise-le-diplomate-tabac',
    name: 'Costume Croisé « Le Diplomate » Tabac',
    subtitle: 'Coupe croisée 2×1 · Revers en pointe surpiqués',
    reference: 'AM-102',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    badge: 'COLLECTION VIP',
    fabric: "Super 200's · Laine Mérinos",
    cut: 'Coupe Croisée Napolitaine',
    image: '/ampa-diplomate.png',
    colors: [
      { name: 'Marron Tabac', hex: '#6e472b', image: '/ampa-diplomate.png' },
      { name: 'Vert Olive Impérial', hex: '#4a5240', image: '/ampa-hero.png' },
      { name: 'Anthracite Perle', hex: '#3e4247', image: '/ampa-three-piece.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 95000,
    compareAtPrice: 110000,
    formula: [
      'Pièce seule (Standard)',
      'Pack Élégance (+ Chemise & Cravate Soie +15 000 FCFA)',
      'Pack VIP Cérémonie Complet (+25 000 FCFA)',
    ],
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Une nuance chaude et souveraine qui capte la lumière de Dakar. Confectionné en Super 200’s au tombé fluide et infroissable, Le Diplomate Tabac impose une prestance immédiate lors des conseils d’administration comme des grandes cérémonies.',
    highlights: [
      'Épaules structurées naturelles et entoilage souple haute tenue',
      'Revers en pointe généreux avec boutonnière milanaise',
      'Pantalon taille haute à double pince et pattes de serrage réglables',
      'Ourlet sur-mesure réalisable en 30 minutes avant expédition',
    ],
    unhemmedNote: true,
    featured: true,
    bestSeller: true,
  },
  {
    slug: 'costume-bleu-nuit',
    name: 'Costume 2 Pièces « Le Présidentiel » Bleu Nuit',
    subtitle: 'Coupe droite intemporelle · Super 200’s',
    reference: 'AM-002',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    badge: 'ESSENTIEL',
    fabric: "Super 200's · Laine Froide",
    cut: 'Coupe Ajustée Moderne',
    image: '/ampa-suit.png',
    colors: [
      { name: 'Bleu Nuit', hex: '#202d40', image: '/ampa-suit.png' },
      { name: 'Vert Olive', hex: '#535644', image: '/ampa-hero.png' },
      { name: 'Gris Anthracite', hex: '#3b3e42', image: '/ampa-three-piece.png' },
    ],
    sizes: ['44', '46', '48', '50', '52', '54', '56', '58'],
    price: 80000,
    compareAtPrice: 95000,
    formula: [
      'Pièce seule (Standard)',
      'Pack Élégance (+ Chemise & Cravate Soie +15 000 FCFA)',
      'Pack VIP Cérémonie Complet (+25 000 FCFA)',
    ],
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Une coupe nette et intemporelle, indispensable du vestiaire masculin à Dakar. Sa laine froide Super 200’s assure une fraîcheur remarquable du bureau aux réceptions nocturnes.',
    highlights: [
      'Veste 2 boutons à cran aigu et double fente arrière d’aisance',
      'Doublure respirante demi-dos pour un confort thermique optimal',
      'Pantalon fuselé livré avec réserve d’ourlet',
      'Idéal pour les dirigeants, avocats, cadres et événements officiels',
    ],
    unhemmedNote: true,
    featured: true,
    bestSeller: true,
  },
  {
    slug: 'costume-trois-pieces-vip-anthracite',
    name: 'Costume 3 Pièces VIP « L’Ambassadeur » Gris Perle',
    subtitle: 'Veste, Gilet croisé & Pantalon · Laine Super 200’s',
    reference: 'AM-103',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    badge: 'NOUVEAUTÉ VIP',
    fabric: "Super 200's · Tissage Italien",
    cut: 'Coupe 3 Pièces avec Gilet Croisé',
    image: '/ampa-three-piece.png',
    colors: [
      { name: 'Gris Perle & Anthracite', hex: '#494d52', image: '/ampa-three-piece.png' },
      { name: 'Bleu Nuit', hex: '#202d40', image: '/ampa-suit.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58'],
    price: 115000,
    compareAtPrice: 135000,
    formula: [
      'Ensemble 3 pièces seul',
      'Pack Élégance (+ Chemise & Cravate Soie +15 000 FCFA)',
      'Pack VIP Mariage & Gala (+25 000 FCFA)',
    ],
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'L’alliance suprême de la distinction. Cet ensemble 3 pièces associe une veste structurée, un gilet croisé à revers châle et un pantalon à pinces pour une allure irréprochable même lorsque vous retirez la veste.',
    highlights: [
      'Ensemble complet 3 pièces : Veste + Gilet croisé 6 boutons + Pantalon',
      'Dos du gilet en soie jacquard avec boucle de cintrage métallique',
      'Tombé lourd et infroissable haute densité',
      'Service retouche prioritaire disponible au showroom de Dakar',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'smoking-gala-imperial-noir',
    name: 'Smoking de Gala « Le Souverain » Revers Satin',
    subtitle: 'Revers châle en satin de soie · Mariage & Gala',
    reference: 'AM-104',
    category: 'costumes',
    collectionTag: 'smokings-gala',
    collectionLabel: 'Smokings & Cérémonie',
    badge: 'MARIAGE & GALA',
    fabric: 'Laine Turque & Satin de Soie',
    cut: 'Coupe Cérémonie Ajustée',
    image: '/ampa-smoking.png',
    colors: [
      { name: 'Noir Onyx & Satin', hex: '#141416', image: '/ampa-smoking.png' },
      { name: 'Bleu Minuit Gala', hex: '#172030', image: '/ampa-suit.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58'],
    price: 125000,
    compareAtPrice: 150000,
    formula: [
      'Smoking 2 pièces (Veste + Pantalon à galon)',
      'Pack Marié Complet (+ Chemise Col Cassé, Nœud Papillon & Boutons +20 000 FCFA)',
    ],
    formulas: [
      {
        id: 'smoking-seul',
        label: 'Smoking 2 pièces (Veste + Pantalon à galon satin)',
        priceDelta: 0,
        description: 'Smoking avec revers châle satiné et pantalon à bande latérale en satin.',
      },
      {
        id: 'pack-marie',
        label: 'Pack Marié & Gala Complet (+ Chemise Smoking, Nœud Papillon & Boutons)',
        priceDelta: 20000,
        description: 'Inclut la chemise à plastron plissé, le nœud papillon en soie, la pochette et les boutons de manchette.',
      },
    ],
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Pensé pour les mariés, témoins d’honneur et soirées de gala à Dakar. Son revers châle gainé de satin véritable et ses boutons recouverts offrent une présence magnétique sous les projecteurs.',
    highlights: [
      'Revers châle en satin de soie véritable à l’éclat profond',
      'Boutons recouverts de satin et poches passepoilées gansées',
      'Pantalon de smoking avec galon latéral en satin et pattes de serrage',
      'Accompagnement personnalisé pour les cortèges de mariage',
    ],
    unhemmedNote: true,
    featured: true,
    bestSeller: true,
  },
  {
    slug: 'costume-safari-sahelien-sable',
    name: 'Costume Safari « Le Sahélien » Beige Sable',
    subtitle: 'Veste col chemise 4 poches & Pantalon · Super 200’s',
    reference: 'AM-105',
    category: 'manteaux',
    collectionTag: 'safari-sahelien',
    collectionLabel: 'Costumes Safari',
    badge: 'TENDANCE DAKAR',
    fabric: "Super 200's · Laine & Lin Infroissable",
    cut: 'Coupe Safari Afro-Chic Moderne',
    image: '/ampa-safari.png',
    colors: [
      { name: 'Beige Sable Sahélien', hex: '#c8b496', image: '/ampa-safari.png' },
      { name: 'Vert Olive', hex: '#535644', image: '/ampa-hero.png' },
      { name: 'Bleu Nuit', hex: '#202d40', image: '/ampa-suit.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 85000,
    compareAtPrice: 98000,
    formula: [
      'Ensemble Safari 2 pièces (Veste + Pantalon)',
      'Ensemble Safari + Retouche Ourlet Express (+3 000 FCFA)',
    ],
    formulas: [
      {
        id: 'safari-standard',
        label: 'Ensemble Safari 2 pièces (Veste + Pantalon)',
        priceDelta: 0,
        description: 'Veste saharienne structurée et pantalon assorti en Super 200’s infroissable.',
      },
      {
        id: 'safari-ourlet',
        label: 'Ensemble Safari + Ourlet ajusté avant livraison',
        priceDelta: 3000,
        description: 'Ourlet réalisé sur-mesure selon votre longueur de jambe avant remise au livreur.',
      },
    ],
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'L’élégance afro-chic contemporaine par excellence. Ce costume Safari en tissu Super 200’s infroissable conjugue l’autorité d’un tailleur et la liberté d’une veste à col chemise, idéal pour le climat dakarois, les vendredis habillés et les réceptions.',
    highlights: [
      'Veste safari à col chemise structuré et 4 poches à plis Watteau',
      'Tissu Super 200’s respirant et totalement infroissable',
      'Se porte à même la peau, avec un t-shirt fin ou une chemise ouverte',
      'Pantalon assorti à pattes de serrage latérales',
    ],
    unhemmedNote: true,
    featured: true,
    bestSeller: true,
  },
  {
    slug: 'manteau-camel-long',
    name: 'Manteau Croisé « Le Souverain » Laine & Cachemire',
    subtitle: 'Coupe croisée 6 boutons · Longueur au genou (102 cm)',
    reference: 'AMPA-M-001',
    supplierReference: 'KP-3120',
    status: 'published',
    category: 'manteaux',
    collectionTag: 'manteaux-blazers',
    collectionLabel: 'Manteaux & Blazers',
    presentation: 'buste',
    badge: 'COLLECTION MANTEAUX',
    fabric: '85% Laine Mérinos · 15% Cachemire',
    cut: 'Croisé 6 Boutons · Revers en Pointe',
    coatLength: 'genou',
    backLengthCm: 102,
    image: '/ampa-coat.png',
    colors: [
      {
        id: 'camel',
        name: 'Camel Impérial',
        hex: '#a8794e',
        image: '/ampa-coat.png',
        images: ['/ampa-coat.png', '/ampa-buste-manteau-camel.jpg'],
      },
      {
        id: 'noir-onyx',
        name: 'Noir Onyx',
        hex: '#18181a',
        image: '/ampa-buste-manteau-noir.jpg',
        images: ['/ampa-buste-manteau-noir.jpg'],
      },
      {
        id: 'bordeaux',
        name: 'Bordeaux Grand Cru',
        hex: '#561c28',
        image: '/ampa-buste-manteau-bordeaux.jpg',
        images: ['/ampa-buste-manteau-bordeaux.jpg'],
      },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 115000,
    compareAtPrice: 135000,
    formula: [
      'Manteau seul avec housse de voyage',
      'Pack Voyage Diaspora (+ Col roulé mérinos noir +18 000 FCFA)',
    ],
    formulas: [
      {
        id: 'manteau-seul',
        label: 'Manteau seul avec housse de voyage AMPA',
        priceDelta: 0,
        description: 'Idéal pour les soirées fraîches dakaroises (Almadies / Corniche) et vos déplacements à l’international.',
      },
      {
        id: 'pack-voyage',
        label: 'Pack Voyage (+ Pull Col Roulé Mérinos Noir)',
        priceDelta: 18000,
        description: 'Inclut le pull col roulé fin noir porté sous le manteau.',
      },
    ],
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Manteau croisé 6 boutons inspiré des grandes maisons tailleur. Conçu pour tomber proprement au-dessus du genou et se porter avec aisance par-dessus une veste de costume lors de vos soirées sur la Corniche comme de vos voyages d’affaires.',
    highlights: [
      'Drap de laine vierge et cachemire au tombé dense et velouté',
      'Épaule tailleur étudiée pour glisser sans pli sur un costume croisé ou droit',
      'Longueur dos 102 cm (taille 50) : couvre entièrement la veste jusqu’au genou',
      'Doublure intégrale satinée avec deux poches portefeuille intérieures',
    ],
    unhemmedNote: false,
    featured: true,
    featuredOrder: 2,
    heroTagline: 'La ligne longue souveraine.',
  },
  {
    slug: 'costume-olive-coupe-croisee',
    name: 'Costume Croisé Cérémonie Olive & Or',
    subtitle: 'Édition prestige · Boutons dorés ciselés ou ton sur ton',
    reference: 'AM-001',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    badge: 'SIGNATURE AMPA',
    fabric: "Super 200's · 100% Laine",
    cut: 'Coupe Croisée Ajustée',
    image: '/ampa-hero.png',
    colors: [
      { name: 'Vert Olive', hex: '#535644', image: '/ampa-hero.png' },
      { name: 'Bleu Nuit', hex: '#202d40', image: '/ampa-suit.png' },
    ],
    sizes: ['48', '50', '52', '54', '56'],
    price: 90000,
    compareAtPrice: 105000,
    formula: [
      'Pièce seule (Standard)',
      'Pack Élégance (+ Chemise & Cravate Soie +15 000 FCFA)',
    ],
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Une silhouette affirmée, pensée pour les grandes occasions comme pour les jours qui comptent. Coupe croisée iconique qui souligne la carrure et affine la taille.',
    highlights: [
      'Coupe croisée équilibrée testée sur toutes les morphologies',
      'Tissu laine Super 200’s souple et thermorégulateur',
      'Pantalon assorti livré avec réserve d’ourlet pour un tombé sur-mesure',
    ],
    unhemmedNote: true,
    featured: false,
  },
  {
    slug: 'costume-ceremonie-olive',
    name: 'Costume 2 Pièces « Le Doyen » Vert Sauge',
    subtitle: 'Élégance contemporaine · Réceptions & Cérémonies',
    reference: 'AM-004',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    badge: 'DISPONIBLE',
    fabric: "Super 180's · Laine Vierge",
    cut: 'Coupe Droite Équilibrée',
    image: '/ampa-hero.png',
    colors: [
      { name: 'Vert Olive', hex: '#535644', image: '/ampa-hero.png' },
      { name: 'Marron Tabac', hex: '#6e472b', image: '/ampa-diplomate.png' },
    ],
    sizes: ['48', '50', '52', '54', '56', '58'],
    price: 78000,
    compareAtPrice: 90000,
    formula: [
      'Pièce seule (Standard)',
      'Pack Élégance (+ Chemise & Cravate Soie +15 000 FCFA)',
    ],
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Le ton juste pour célébrer les moments qui rassemblent. Une coupe droite moderne qui offre une aisance exceptionnelle tout au long de la journée.',
    highlights: [
      'Tissu léger infroissable parfait pour le climat sénégalais',
      'Finitions intérieures passepoilées façon tailleur',
      'Retouche ourlet disponible en 30 min avant livraison',
    ],
    unhemmedNote: true,
    featured: false,
  },
  {
    slug: 'coffret-accessoires-souverain-chemise-cravate',
    name: 'Coffret Prestige Chemise & Cravate Tricotée Main',
    subtitle: 'Chemise Coton Égyptien + Cravate Soie + Pochette + Boutons',
    reference: 'AM-201',
    category: 'manteaux',
    collectionTag: 'chemises-accessoires',
    collectionLabel: 'Chemises & Accessoires',
    badge: 'IDÉE CADEAU',
    fabric: '100% Coton Égyptien & Soie Naturelle',
    cut: 'Col Italien Structuré & Cravate Bout Carré',
    image: '/ampa-accessories.png',
    colors: [
      { name: 'Blanc & Or / Onyx', hex: '#d4af37', image: '/ampa-accessories.png' },
      { name: 'Blanc & Bleu Nuit', hex: '#202d40', image: '/ampa-accessories.png' },
      { name: 'Blanc & Vert Impérial', hex: '#4a5240', image: '/ampa-accessories.png' },
    ],
    sizes: ['S (38)', 'M (40)', 'L (42)', 'XL (44)', '2XL (46)', '3XL (48)'],
    price: 35000,
    compareAtPrice: 45000,
    formula: [
      'Coffret Complet (Chemise + Cravate + Pochette + Boutons de manchette)',
      'Coffret + Emballage Cadeau Calligraphié (+2 500 FCFA)',
    ],
    formulas: [
      {
        id: 'coffret-standard',
        label: 'Coffret Complet (Chemise + Cravate + Pochette + Boutons)',
        priceDelta: 0,
        description: 'Présenté dans un écrin rigide aimanté AMPA Dakar.',
      },
      {
        id: 'coffret-cadeau',
        label: 'Coffret + Écrin Cadeau & Carte Calligraphiée',
        priceDelta: 2500,
        description: 'Prêt à offrir avec message personnalisé imprimé sur papier coton.',
      },
    ],
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'L’accord parfait pour sublimer votre costume AMPA ou offrir un présent mémorable. Réunit notre chemise blanche signature en popeline de coton double retors, une cravate en soie tricotée à la main, une pochette coordonnée et une paire de boutons de manchette.',
    highlights: [
      'Chemise 100 % coton égyptien double retors, poignets mousquetaires ou mixtes',
      'Cravate en soie naturelle et pochette roulottée à la main',
      'Paire de boutons de manchette en laiton doré et pierre onyx',
      'Épingle fleur de boutonnière incluse dans le coffret',
    ],
    unhemmedNote: false,
    featured: true,
  },
  // --- NOUVEAUX MODÈLES SUR BUSTE MANNEQUIN TAILLEUR & ÉDITORIAUX ---
  {
    slug: 'costume-croise-buste-bleu-indigo',
    name: 'Costume Croisé « Le Ministre » Bleu Indigo',
    subtitle: 'Présentation Buste Tailleur · Coupe 6 boutons & Pantalon Gurkha',
    reference: 'AM-106',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    presentation: 'buste',
    badge: 'SUR BUSTE · NOUVEAU',
    fabric: "Super 200's · Laine Vierge Indigo",
    cut: 'Coupe Croisée 6×2 Revers Pointe',
    image: '/ampa-buste-croise-indigo.jpg',
    colors: [
      {
        name: 'Bleu Indigo Royal (Buste)',
        hex: '#252f59',
        image: '/ampa-buste-croise-indigo.jpg',
        images: ['/ampa-buste-croise-indigo.jpg', '/ampa-look-croise-indigo.jpg'],
      },
      { name: 'Bleu Indigo (Porté)', hex: '#22315c', image: '/ampa-look-croise-indigo.jpg' },
      { name: 'Gris Perle Clair (Buste)', hex: '#9aa0a8', image: '/ampa-buste-croise-gris.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 95000,
    compareAtPrice: 115000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Présenté sur buste mannequin d’atelier avec son pantalon à pattes de serrage bouclées, « Le Ministre » en laine Super 200’s Bleu Indigo offre une carrure souveraine et un drapé lumineux pour les audiences officielles comme les grandes réceptions.',
    highlights: [
      'Exposition fidèle sur buste tailleur avec pantalon assorti à boucle Gurkha',
      'Veste croisée 6 boutons à larges revers en pointe et pochette assortie',
      'Laine Super 200’s respirante à micro-armure lumineuse',
      'Livré avec réserve d’ourlet — ajustement 30 min disponible au showroom',
    ],
    unhemmedNote: true,
    featured: true,
    bestSeller: true,
  },
  {
    slug: 'costume-croise-buste-gris-perle',
    name: 'Costume Croisé « Le Consul » Gris Perle Clair',
    subtitle: 'Présentation Buste Tailleur · Super 200’s Solaire',
    reference: 'AM-107',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    presentation: 'buste',
    badge: 'SUR BUSTE',
    fabric: "Super 200's · Laine Mérinos Perle",
    cut: 'Coupe Croisée Napolitaine',
    image: '/ampa-buste-croise-gris.jpg',
    colors: [
      { name: 'Gris Perle Clair', hex: '#9aa0a8', image: '/ampa-buste-croise-gris.jpg' },
      { name: 'Anthracite Rayé Craie', hex: '#474a4f', image: '/ampa-buste-croise-raye.jpg' },
      { name: 'Bleu Indigo Royal', hex: '#252f59', image: '/ampa-buste-croise-indigo.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58'],
    price: 95000,
    compareAtPrice: 112000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'D’une fraîcheur visuelle incomparable sous le soleil de Dakar, « Le Consul » Gris Perle Clair marie l’architecture d’un croisé 6 boutons à la légèreté d’une laine froide Super 200’s, accompagné de son pantalon à boucle latérale.',
    highlights: [
      'Gris perle lumineux idéal pour mariages de jour, cérémonies et conseils',
      'Boutons en corne véritable et revers en pointe piqués façon tailleur',
      'Pantalon plissé à patte de serrage bouclée sans besoin de ceinture',
      'Ourlet express 30 min avant livraison à Dakar',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'costume-croise-rayures-craie-anthracite',
    name: 'Costume Croisé « Le Banquier » Anthracite Rayé',
    subtitle: 'Présentation Buste Tailleur · Fines rayures craie sartoriales',
    reference: 'AM-108',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    presentation: 'buste',
    badge: 'ÉDITION PRESTIGE',
    fabric: "Super 200's · Flanelle Légère Rayée",
    cut: 'Coupe Croisée Banquier 6×2',
    image: '/ampa-buste-croise-raye.jpg',
    colors: [
      { name: 'Anthracite Rayures Craie', hex: '#474a4f', image: '/ampa-buste-croise-raye.jpg' },
      { name: 'Gris Perle Uni', hex: '#9aa0a8', image: '/ampa-buste-croise-gris.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 98000,
    compareAtPrice: 118000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'L’archétype du power-suit sartorial. Ses fines rayures craie espacées allongent verticalement la silhouette tout en affirmant une autorité exécutive immédiate, présenté complet avec son pantalon assorti à patte Gurkha.',
    highlights: [
      'Raccord parfait des rayures craie aux épaules, revers et poches',
      'Épaule structurée Savile Row et entoilage souple respirant',
      'Pantalon assorti à pinces et boucle d’ajustement à la taille',
      'Idéal pour dirigeants, avocats et sommets internationaux',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'costume-croise-bordeaux-imperial',
    name: 'Costume Croisé « L’Excellence » Bordeaux Lie-de-Vin',
    subtitle: 'Présentation Buste Tailleur · Drap profond de cérémonie',
    reference: 'AM-109',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    presentation: 'buste',
    badge: 'MARIAGE & VIP',
    fabric: "Super 200's · Laine Vierge Grand Cru",
    cut: 'Coupe Croisée Cérémonie',
    image: '/ampa-buste-croise-bordeaux.jpg',
    colors: [
      { name: 'Bordeaux Lie-de-Vin', hex: '#581f2b', image: '/ampa-buste-croise-bordeaux.jpg' },
      { name: 'Brun Chocolat Espresso', hex: '#3c2820', image: '/ampa-buste-croise-espresso.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58'],
    price: 98000,
    compareAtPrice: 120000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Un bordeaux lie-de-vin d’une richesse rare qui sublime particulièrement les carnations chaudes et ébène. Pensé pour le marié moderne ou l’invité d’honneur qui souhaite se distinguer avec raffinement.',
    highlights: [
      'Pigments profonds lie-de-vin aux reflets soyeux sous l’éclairage du soir',
      'Accord magistral avec chemise blanche et cravate or champagne',
      'Pantalon assorti à patte de serrage bouclée inclus',
      'Retouche d’ourlet express en 30 minutes à Dakar',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'costume-croise-chocolat-espresso',
    name: 'Costume Croisé « Le Régent » Brun Espresso',
    subtitle: 'Présentation Buste Tailleur · Ton terreux intense & chaud',
    reference: 'AM-110',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    presentation: 'buste',
    badge: 'SUR BUSTE',
    fabric: "Super 200's · Laine Peignée",
    cut: 'Coupe Croisée Structurée',
    image: '/ampa-buste-croise-espresso.jpg',
    colors: [
      { name: 'Brun Chocolat Espresso', hex: '#3c2820', image: '/ampa-buste-croise-espresso.jpg' },
      { name: 'Marron Tabac', hex: '#6e472b', image: '/ampa-diplomate.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 95000,
    compareAtPrice: 112000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Plus chaleureux que le noir et plus singulier que le gris, le Brun Espresso s’impose comme la nouvelle référence des vestiaires diplomatiques et sartoriaux contemporains.',
    highlights: [
      'Drap de laine Super 200’s teint en fil au tombé impeccable',
      'Revers en pointe généreux qui élargissent visuellement le buste',
      'Pantalon coordonné livré avec réserve de longueur pour ourlet sur-mesure',
    ],
    unhemmedNote: true,
    featured: false,
  },
  {
    slug: 'costume-col-mao-souverain-noir-or',
    name: 'Costume Col Mao « Le Dignitaire » Noir & Or',
    subtitle: 'Présentation Buste Tailleur · Col officier 5 boutons cerclés d’or',
    reference: 'AM-111',
    category: 'costumes',
    collectionTag: 'col-mao-ceremonie',
    collectionLabel: 'Col Mao & Cérémonie',
    presentation: 'buste',
    badge: 'EXCLUSIVITÉ GALA',
    fabric: "Super 200's · Laine Noir Onyx",
    cut: 'Coupe Officier Col Mao',
    image: '/ampa-buste-mao-noir-or.jpg',
    colors: [
      { name: 'Noir Onyx & Boutons Or', hex: '#17191c', image: '/ampa-buste-mao-noir-or.jpg' },
      { name: 'Vert Forêt Col Chemise', hex: '#2d3f2e', image: '/ampa-buste-safari-emeraude.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 105000,
    compareAtPrice: 125000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Silhouette impériale à col Mao structuré rehaussé de cinq boutons noirs cerclés d’or et d’une pochette de soie dorée. Une alternative noble au smoking classique pour les galas, Tabaski, Korité et réceptions officielles à Dakar.',
    highlights: [
      'Col Mao rigide au maintien parfait toute la soirée, sans cravate requise',
      'Cinq boutons d’apparat cerclés de métal doré et pochette coordonnée',
      'Pantalon noir onyx à ceinture Gurkha bouclée assorti',
      'Ourlet réalisé en 30 min par notre maître tailleur',
    ],
    unhemmedNote: true,
    featured: true,
    bestSeller: true,
  },
  {
    slug: 'costume-riviera-lin-laine-sable',
    name: 'Costume 2 Pièces « Le Riviera » Sable Lin & Laine',
    subtitle: 'Présentation Buste Tailleur · Fraîcheur estivale Almadies & Saly',
    reference: 'AM-112',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    presentation: 'buste',
    badge: 'SUR BUSTE · ÉTÉ',
    fabric: '65% Laine Vierge · 35% Lin Italien',
    cut: 'Coupe Droite 2 Boutons Souple',
    image: '/ampa-buste-lin-sable.jpg',
    colors: [
      { name: 'Sable Écru Naturel', hex: '#cbbba2', image: '/ampa-buste-lin-sable.jpg' },
      { name: 'Taupe Sahélien', hex: '#8d7b68', image: '/ampa-buste-safari-taupe.jpg' },
    ],
    sizes: ['44', '46', '48', '50', '52', '54', '56', '58'],
    price: 88000,
    compareAtPrice: 105000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Mariage subtil du lin italien pour la respirabilité et de la laine vierge pour éviter le froissement. Idéal pour les mariages en bord de mer aux Almadies, à Saly ou les déjeuners d’affaires en terrasse.',
    highlights: [
      'Mélange laine & lin thermorégulateur ultra-léger sur l’épaule',
      'Veste droite 2 boutons à cran aigu et poches à rabat',
      'Pantalon sable à patte de serrage Gurkha présenté sous le buste',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'smoking-gala-palais-ivoire-satin',
    name: 'Smoking de Gala « Le Palais » Ivoire & Revers Satin',
    subtitle: 'Veste Dinner Ivoire à revers châle noir & Pantalon Onyx',
    reference: 'AM-113',
    category: 'costumes',
    collectionTag: 'smokings-gala',
    collectionLabel: 'Smokings & Cérémonie',
    presentation: 'editorial',
    badge: 'ÉDITION MARIÉ',
    fabric: 'Laine Crème Ivoire & Satin de Soie Noir',
    cut: 'Coupe Dinner Jacket Revers Châle',
    image: '/ampa-look-smoking-ivoire.jpg',
    colors: [
      { name: 'Ivoire & Satin Noir', hex: '#ece5d5', image: '/ampa-look-smoking-ivoire.jpg' },
      { name: 'Noir Onyx Intégral', hex: '#141416', image: '/ampa-smoking.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58'],
    price: 130000,
    compareAtPrice: 155000,
    formulas: [
      {
        id: 'dinner-standard',
        label: 'Ensemble Smoking 2 pièces (Veste Ivoire + Pantalon Noir)',
        priceDelta: 0,
        description: 'Veste ivoire à revers châle satin noir + pantalon noir à galon satiné.',
      },
      {
        id: 'dinner-complet',
        label: 'Pack Marié Royal (+ Chemise Plissée, Nœud Papillon, Ceinture & Boutons)',
        priceDelta: 22000,
        description: 'Tenue de cérémonie complète prête à porter avec housse rigide AMPA.',
      },
    ],
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'La tenue de marié et de tapis rouge par excellence. Le contraste entre la veste ivoire lumineuse, le revers châle en satin noir profond et le pantalon fuselé onyx garantit une allure inoubliable.',
    highlights: [
      'Revers châle gainé de satin de soie véritable anti-reflet',
      'Veste 1 bouton recouvert de satin avec poches passepoilées',
      'Pantalon de smoking noir à bande satinée latérale inclus',
    ],
    unhemmedNote: true,
    featured: true,
    featuredOrder: 4,
    heroTagline: 'L’éclat du soir à Dakar.',
    bestSeller: true,
  },
  {
    slug: 'costume-croise-look-emissaire-indigo',
    name: 'Costume Croisé « L’Émissaire » Bleu Roi Solaire',
    subtitle: 'Édition Lookbook Dakar · Laine Super 200’s quatre saisons',
    reference: 'AM-114',
    category: 'costumes',
    collectionTag: 'croises',
    collectionLabel: 'Costumes Croisés',
    presentation: 'editorial',
    badge: 'NOUVEAUTÉ',
    fabric: "Super 200's · Laine Froide",
    cut: 'Coupe Croisée Ajustée',
    image: '/ampa-look-croise-indigo.jpg',
    colors: [
      { name: 'Bleu Roi Solaire (Porté)', hex: '#22315c', image: '/ampa-look-croise-indigo.jpg' },
      { name: 'Vue sur Buste Tailleur', hex: '#252f59', image: '/ampa-buste-croise-indigo.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58'],
    price: 95000,
    compareAtPrice: 115000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Photographié en lumière naturelle à Dakar, « L’Émissaire » révèle toute la profondeur de notre drap Bleu Roi Super 200’s associé à une coupe croisée nette qui structure les épaules.',
    highlights: [
      'Tombé net sans pli du matin jusqu’au soir',
      'Double fente d’aisance au dos et demi-doublure respirante',
      'Pantalon assorti ajustable aux hanches',
    ],
    unhemmedNote: true,
    featured: false,
  },
  {
    slug: 'costume-safari-buste-vert-emeraude',
    name: 'Costume Safari « Le Gouverneur » Vert Forêt',
    subtitle: 'Présentation Buste Tailleur · Col chemise boutonné sans cravate',
    reference: 'AM-115',
    category: 'manteaux',
    collectionTag: 'safari-sahelien',
    collectionLabel: 'Costumes Safari',
    presentation: 'buste',
    badge: 'SUR BUSTE · SAFARI',
    fabric: "Super 200's · Gabardine Respirante",
    cut: 'Coupe Safari Ministérielle 5 Boutons',
    image: '/ampa-buste-safari-emeraude.jpg',
    colors: [
      {
        name: 'Vert Forêt Émeraude (Buste)',
        hex: '#2d3f2e',
        image: '/ampa-buste-safari-emeraude.jpg',
        images: ['/ampa-buste-safari-emeraude.jpg', '/ampa-look-safari-emeraude.jpg'],
      },
      { name: 'Vert Forêt (Porté)', hex: '#283b2a', image: '/ampa-look-safari-emeraude.jpg' },
      { name: 'Taupe Gabardine (Buste)', hex: '#8d7b68', image: '/ampa-buste-safari-taupe.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 85000,
    compareAtPrice: 98000,
    formulas: [
      {
        id: 'safari-buste-std',
        label: 'Ensemble Safari 2 pièces (Veste + Pantalon Gurkha)',
        priceDelta: 0,
        description: 'Tunique tailleur à col chemise et pantalon assorti à boucle latérale.',
      },
      {
        id: 'safari-buste-hem',
        label: 'Ensemble Safari + Ourlet Express 30 min inclus',
        priceDelta: 3000,
        description: 'Pantalon ajusté à votre mesure exacte avant livraison à Dakar.',
      },
    ],
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Inspiré des tenues officielles contemporaines d’Afrique de l’Ouest, « Le Gouverneur » en gabardine Vert Forêt se boutonne jusqu’au col chemise sans nécessiter de cravate, présenté sur buste avec son pantalon à boucle.',
    highlights: [
      'Ligne épurée à boutonnage droit et col chemise tailleur rigide',
      'Poche poitrine passepoilée et deux poches basses à rabat',
      'Pantalon assorti à patte de serrage bouclée inclus',
    ],
    unhemmedNote: true,
    featured: true,
    bestSeller: true,
  },
  {
    slug: 'costume-safari-buste-taupe-gabardine',
    name: 'Costume Safari « Le Chancelier » Taupe Cendré',
    subtitle: 'Présentation Buste Tailleur · Gabardine infroissable 4 poches',
    reference: 'AM-116',
    category: 'manteaux',
    collectionTag: 'safari-sahelien',
    collectionLabel: 'Costumes Safari',
    presentation: 'buste',
    badge: 'SUR BUSTE · SAFARI',
    fabric: "Super 200's · Gabardine Sahélienne",
    cut: 'Coupe Safari Structurée',
    image: '/ampa-buste-safari-taupe.jpg',
    colors: [
      { name: 'Taupe Cendré (Buste)', hex: '#8d7b68', image: '/ampa-buste-safari-taupe.jpg' },
      { name: 'Vert Forêt (Buste)', hex: '#2d3f2e', image: '/ampa-buste-safari-emeraude.jpg' },
      { name: 'Beige Sable', hex: '#c8b496', image: '/ampa-safari.png' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 85000,
    compareAtPrice: 98000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Présenté sur mannequin buste en bois tourné, cet ensemble Safari Taupe Cendré incarne le chic décontracté dakarois : structuré comme un costume, léger et respirant comme une chemise sur-mesure.',
    highlights: [
      'Quatre poches à rabat boutonnées d’inspiration saharienne noble',
      'Tissu infroissable idéal pour les déplacements et journées intenses',
      'Pantalon assorti présenté plié sous la veste',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'costume-safari-ambassade-emeraude-porte',
    name: 'Costume Safari « L’Ambassade » Émeraude',
    subtitle: 'Édition Lookbook Dakar · Minimalisme sartorial 5 boutons',
    reference: 'AM-117',
    category: 'manteaux',
    collectionTag: 'safari-sahelien',
    collectionLabel: 'Costumes Safari',
    presentation: 'editorial',
    badge: 'SIGNATURE DAKAR',
    fabric: "Super 200's · Laine Tropicale",
    cut: 'Coupe Droite Minimaliste',
    image: '/ampa-look-safari-emeraude.jpg',
    colors: [
      { name: 'Vert Émeraude (Porté)', hex: '#283b2a', image: '/ampa-look-safari-emeraude.jpg' },
      { name: 'Vue sur Buste Tailleur', hex: '#2d3f2e', image: '/ampa-buste-safari-emeraude.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 85000,
    compareAtPrice: 98000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Une allure architecturale sobre et magnétique, portée boutonnée jusqu’en haut. Sa nuance Vert Émeraude fait écho aux codes identitaires de la Maison AMPA.',
    highlights: [
      'Coupe nette sans revers qui allonge le buste',
      'Laine tropicale ultra-respirante adaptée à toute l’année au Sénégal',
      'Ourlet express réalisable en 30 minutes',
    ],
    unhemmedNote: true,
    featured: false,
  },
  // --- COLLECTION COSTUMES DROITS 2 BOUTONS (NON CROISÉS) « LE SÉNATEUR » SUR BUSTE ---
  {
    slug: 'costume-droit-le-senateur-bleu-marine',
    name: 'Costume Droit « Le Sénateur » Bleu Marine',
    subtitle: 'Coupe Droite 2 Boutons (Non Croisé) · 8 Couleurs Disponibles sur Buste',
    reference: 'AM-118',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    presentation: 'buste',
    badge: 'COUPE DROITE · 8 NUANCES',
    fabric: "Super 200's · Laine Vierge Quatre Saisons",
    cut: 'Coupe Droite 2 Boutons Ajustée',
    image: '/ampa-buste-droit-marine.jpg',
    colors: [
      {
        name: 'Bleu Marine Présidentiel',
        hex: '#1e2c50',
        image: '/ampa-buste-droit-marine.jpg',
        images: ['/ampa-buste-droit-marine.jpg', '/ampa-suit.png'],
      },
      { name: 'Noir Onyx Cérémonie', hex: '#1a1c20', image: '/ampa-buste-droit-noir.jpg' },
      { name: 'Gris Anthracite', hex: '#42464c', image: '/ampa-buste-droit-anthracite.jpg' },
      { name: 'Gris Perle Clair', hex: '#848990', image: '/ampa-buste-droit-gris.jpg' },
      { name: 'Vert Forêt Impérial', hex: '#203a2b', image: '/ampa-buste-droit-emeraude.jpg' },
      { name: 'Brun Tabac Cognac', hex: '#68422a', image: '/ampa-buste-droit-tabac.jpg' },
      { name: 'Bordeaux Grand Cru', hex: '#561c28', image: '/ampa-buste-droit-bordeaux.jpg' },
      { name: 'Sable Écru Naturel', hex: '#cbbba2', image: '/ampa-buste-lin-sable.jpg' },
    ],
    sizes: ['44', '46', '48', '50', '52', '54', '56', '58', '60'],
    price: 85000,
    compareAtPrice: 105000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Pour les amateurs de sobriété présidentielle qui préfèrent la fluidité d’un costume droit non croisé. « Le Sénateur » présente un boutonnage simple 2 boutons à cran tailleur surpiqué, accompagné de son pantalon assorti à patte de serrage bouclée Gurkha. Décliné en 8 nuances sartoriales.',
    highlights: [
      'Veste droite simple boutonnage (non croisée) qui élance naturellement la silhouette',
      'Surpiqûres tailleur AMF le long des revers et des poches plaquées',
      'Pantalon coordonné à pinces et boucle d’ajustement Gurkha sans ceinture',
      'Disponible immédiatement en 8 coloris exécutifs (Marine, Noir, Anthracite, Gris, Émeraude, Tabac, Bordeaux, Sable)',
    ],
    unhemmedNote: true,
    featured: true,
    featuredOrder: 5,
    heroTagline: 'La ligne droite souveraine.',
    bestSeller: true,
  },
  {
    slug: 'costume-droit-le-senateur-noir-onyx',
    name: 'Costume Droit « Le Sénateur » Noir Onyx',
    subtitle: 'Coupe Droite 2 Boutons (Non Croisé) · Sobriété Officielle & Soirée',
    reference: 'AM-119',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    presentation: 'buste',
    badge: 'SUR BUSTE · ESSENTIEL',
    fabric: "Super 200's · Laine Noir Intense",
    cut: 'Coupe Droite 2 Boutons',
    image: '/ampa-buste-droit-noir.jpg',
    colors: [
      { name: 'Noir Onyx Intense', hex: '#1a1c20', image: '/ampa-buste-droit-noir.jpg' },
      { name: 'Bleu Marine Présidentiel', hex: '#1e2c50', image: '/ampa-buste-droit-marine.jpg' },
      { name: 'Gris Anthracite', hex: '#42464c', image: '/ampa-buste-droit-anthracite.jpg' },
      { name: 'Bordeaux Grand Cru', hex: '#561c28', image: '/ampa-buste-droit-bordeaux.jpg' },
    ],
    sizes: ['44', '46', '48', '50', '52', '54', '56', '58', '60'],
    price: 85000,
    compareAtPrice: 102000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'L’incontournable costume droit noir 2 boutons présenté sur buste tailleur. Sa coupe nette non croisée se porte aussi bien ouverte que boutonnée, du cabinet aux grandes réceptions nocturnes de Dakar.',
    highlights: [
      'Noir profond mat sans brillance synthétique grâce à la laine vierge Super 200’s',
      'Coupe droite 2 boutons confortable et structurée aux épaules',
      'Pantalon assorti à ceinture Gurkha bouclée inclus',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'costume-droit-le-magistrat-anthracite',
    name: 'Costume Droit « Le Magistrat » Gris Anthracite',
    subtitle: 'Coupe Droite 2 Boutons (Non Croisé) · Affaires & Audiences',
    reference: 'AM-120',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    presentation: 'buste',
    badge: 'SUR BUSTE',
    fabric: "Super 200's · Laine Froide Anthracite",
    cut: 'Coupe Droite 2 Boutons',
    image: '/ampa-buste-droit-anthracite.jpg',
    colors: [
      { name: 'Gris Anthracite', hex: '#42464c', image: '/ampa-buste-droit-anthracite.jpg' },
      { name: 'Gris Perle Clair', hex: '#848990', image: '/ampa-buste-droit-gris.jpg' },
      { name: 'Bleu Marine', hex: '#1e2c50', image: '/ampa-buste-droit-marine.jpg' },
    ],
    sizes: ['44', '46', '48', '50', '52', '54', '56', '58'],
    price: 85000,
    compareAtPrice: 100000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Le costume d’affaires par excellence en coupe droite 2 boutons. Son gris anthracite équilibré traverse les saisons avec une élégance discrète et autoritaire.',
    highlights: [
      'Veste droite simple boutonnage à cran aigu classique',
      'Tissu infroissable respirant pensé pour les journées intenses',
      'Pantalon à boucle latérale réglable livré avec réserve d’ourlet',
    ],
    unhemmedNote: true,
    featured: true,
  },
  {
    slug: 'costume-droit-emeraude-et-tabac',
    name: 'Costume Droit « Le Sénateur » Vert Forêt & Tabac',
    subtitle: 'Coupe Droite 2 Boutons (Non Croisé) · Palette Signature AMPA',
    reference: 'AM-121',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    presentation: 'buste',
    badge: 'SIGNATURE AMPA',
    fabric: "Super 200's · Laine Vierge",
    cut: 'Coupe Droite 2 Boutons',
    image: '/ampa-buste-droit-emeraude.jpg',
    colors: [
      { name: 'Vert Forêt Impérial', hex: '#203a2b', image: '/ampa-buste-droit-emeraude.jpg' },
      { name: 'Brun Tabac Cognac', hex: '#68422a', image: '/ampa-buste-droit-tabac.jpg' },
      { name: 'Bordeaux Grand Cru', hex: '#561c28', image: '/ampa-buste-droit-bordeaux.jpg' },
      { name: 'Gris Perle Clair', hex: '#848990', image: '/ampa-buste-droit-gris.jpg' },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 88000,
    compareAtPrice: 105000,
    formulas: defaultFormulas,
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Toute la noblesse de la palette chromatique Maison AMPA (Vert Forêt, Brun Tabac, Bordeaux et Gris Perle) réunie sur une coupe droite 2 boutons souple, moderne et facile à porter.',
    highlights: [
      'Alternative droite (non croisée) à notre gamme « Le Diplomate »',
      'Surpiqûres tailleur soignées et pochette blanche assortie',
      'Pantalon Gurkha assorti ajustable sans ceinture',
    ],
    unhemmedNote: true,
    featured: true,
    featuredOrder: 5,
    heroTagline: 'La ligne droite souveraine.',
  },
  {
    slug: 'costume-trois-pieces-carreaux-prince-de-galles',
    name: 'Costume 3 Pièces « Le Prince de Galles » Carreaux Gris',
    subtitle: 'Veste 1 bouton, Gilet pied-de-poule contrasté & Pantalon',
    reference: 'AMPA-C-012',
    supplierReference: 'TY-1432',
    status: 'published',
    category: 'costumes',
    collectionTag: 'deux-trois-pieces',
    collectionLabel: 'Costumes 2 & 3 Pièces',
    presentation: 'buste',
    badge: 'NOUVELLE COLLECTION',
    fabric: 'Laine Peignée · Tissage Carreaux Fenêtre',
    cut: 'Coupe Droite 3 Pièces · Gilet Pied-de-Poule',
    image: '/ampa-buste-3pieces-carreaux-gris.jpg',
    colors: [
      {
        id: 'gris-carreaux',
        name: 'Gris Anthracite Carreaux',
        hex: '#575c63',
        image: '/ampa-buste-3pieces-carreaux-gris.jpg',
        images: ['/ampa-buste-3pieces-carreaux-gris.jpg'],
      },
      {
        id: 'marine-profond',
        name: 'Bleu Marine Tailleur',
        hex: '#1c2a44',
        image: '/ampa-buste-droit-marine.jpg',
        images: ['/ampa-buste-droit-marine.jpg'],
      },
      {
        id: 'bordeaux-cru',
        name: 'Bordeaux Grand Cru',
        hex: '#561c28',
        image: '/ampa-buste-droit-bordeaux.jpg',
        images: ['/ampa-buste-droit-bordeaux.jpg'],
      },
    ],
    sizes: ['46', '48', '50', '52', '54', '56', '58', '60'],
    price: 118000,
    compareAtPrice: 135000,
    formulas: [
      {
        id: 'trois-pieces',
        label: 'Ensemble 3 Pièces (Veste + Gilet + Pantalon)',
        priceDelta: 0,
        description: 'Veste carreaux fenêtre, gilet pied-de-poule 5 boutons et pantalon assorti.',
      },
      {
        id: 'pack-elegance',
        label: 'Pack Élégance (+ Chemise & Cravate Soie)',
        priceDelta: 15000,
        description: 'Complété d’une chemise blanche coton égyptien et cravate soie bordeaux.',
      },
    ],
    availability: 'available',
    deliveryTime: 'Livraison Express 24h à Dakar',
    description:
      'Un costume 3 pièces de caractère associant une veste à carreaux fenêtre fins et un gilet pied-de-poule contrasté. Présenté sur buste tailleur pour apprécier la précision du motif, du col et du tombé.',
    highlights: [
      'Ensemble 3 pièces complet avec gilet pied-de-poule 5 boutons',
      'Disponible en stock à Dakar (48–54) et sur commande (46, 56–60)',
      'Livré avec réserve d’ourlet — retouche express en 30 min par notre maître tailleur',
    ],
    unhemmedNote: true,
    featured: true,
    featuredOrder: 3,
    heroTagline: 'L’art du 3 pièces à carreaux.',
  },
]

// ---------------------------------------------------------------------------
// Source des données
//
// En production, AMPA_API_URL pointe vers l'API Laravel (ex. https://admin.ampa-boutique.com).
// Sans AMPA_API_URL (développement local), on utilise les données de démonstration ci-dessus.
// Si l'API est configurée mais ne répond pas, on lève une erreur : Next.js garde alors la
// dernière version en cache plutôt que d'afficher des produits et des prix de démonstration.
// ---------------------------------------------------------------------------

export const PRODUCTS_CACHE_TAG = 'products'
const API_URL = process.env.AMPA_API_URL?.replace(/\/$/, '')

type ApiList<T> = T[] | { data?: T[] }

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: 'application/json' },
    next: { revalidate: 300, tags: [PRODUCTS_CACHE_TAG] },
  })
  if (!response.ok) {
    throw new Error(`API AMPA ${path} : HTTP ${response.status}`)
  }
  return response.json() as Promise<T>
}

export const DEFAULT_DEMO_PRODUCTS: Product[] = demoProducts

/**
 * Construit des variantes à partir du format simplifié (prix unique + supplément de formule).
 * Simule également un mix réaliste « Disponible à Dakar » vs « Sur commande » sur les tailles extrêmes.
 */
export function buildVariantsFromSimple(product: Product): ProductVariant[] {
  if (product.price === null) return []
  const formulas = product.formulas?.length ? product.formulas : defaultFormulas
  const defaultAvail: VariantAvailability =
    product.availability === 'available' ? 'in_stock' : 'on_order'

  return product.colors.flatMap((color, cIdx) =>
    formulas.flatMap((formula) =>
      product.sizes.map((size) => {
        const numSize = Number(size)
        const isExtremeSize = !Number.isNaN(numSize) && (numSize >= 58 || numSize <= 44)
        const availability: VariantAvailability =
          defaultAvail === 'in_stock' && (isExtremeSize || cIdx >= 2) ? 'on_order' : defaultAvail
        return {
          color: colorKey(color),
          formula: formula.id,
          size,
          price: (product.price ?? 0) + (formula.priceDelta ?? 0),
          availability,
          localStock: availability === 'in_stock' ? 2 : 0,
          supplierQty: 15,
        }
      })
    )
  )
}

/**
 * Recalcule les champs de synthèse (prix d'appel, tailles, coloris visibles, disponibilité)
 * à partir des variantes, pour que les cartes, filtres et recherches restent cohérents.
 */
export function normalizeProduct(raw: Product): Product {
  const product: Product = {
    ...raw,
    status: raw.status ?? 'published',
    formulas: raw.formulas?.length ? raw.formulas : raw.variants?.length ? [] : defaultFormulas,
  }
  if (!product.variants?.length) product.variants = buildVariantsFromSimple(raw)

  const colors = visibleColors(product)
  const sellable = orderableVariants(product)
  return {
    ...product,
    colors: colors.length > 0 ? colors : product.colors,
    sizes: orderableSizes(product),
    price: fromPrice(product),
    image: (colors[0]?.image ?? product.colors[0]?.image) || product.image,
    availability: sellable.some((v) => v.availability === 'in_stock') ? 'available' : 'to-confirm',
  }
}

/**
 * Version allégée pour le StoreProvider et les grilles (supprime la matrice `variants[]`
 * et les références fournisseur privées) : divise par ~5 la taille HTML initiale sur mobile.
 */
export function toStorefrontSummary(product: Product): Product {
  const { variants: _variants, supplierReference: _supRef, ...rest } = product
  return {
    ...rest,
    colors: product.colors.map((c) => ({
      id: c.id,
      name: c.name,
      hex: c.hex,
      image: c.image,
      images: c.images?.slice(0, 4),
    })),
  }
}

/** Supprime uniquement les champs internes admin (garde `variants` pour la fiche produit). */
export function toPublicProduct(product: Product): Product {
  const { supplierReference: _supRef, ...rest } = product
  return {
    ...rest,
    variants: product.variants?.map(({ supplierQty: _sq, ...v }) => v),
  }
}

/** Règle de publication côté front : statut publié, au moins un coloris visible et un prix validé. */
export const isSellable = (product: Product) =>
  (product.status ?? 'published') === 'published' &&
  product.colors.length > 0 &&
  product.price !== null

export async function getProducts(): Promise<Product[]> {
  const list = API_URL
    ? await fetchApi<ApiList<Product & { published?: boolean }>>('/api/products').then((payload) =>
        (Array.isArray(payload) ? payload : payload.data ?? []).filter((p) => p.published !== false)
      )
    : demoProducts
  return list.map(normalizeProduct).filter(isSellable).map(toPublicProduct)
}

export type StoreSettings = {
  whatsappNumber: string
  onOrderDelay?: string
}

export async function getSettings(): Promise<StoreSettings> {
  const fallback: StoreSettings = { whatsappNumber: DEFAULT_WHATSAPP }
  if (!API_URL) return fallback
  try {
    const payload = await fetchApi<StoreSettings | { data?: StoreSettings }>('/api/settings')
    const settings = ('data' in payload && payload.data ? payload.data : payload) as StoreSettings
    return { ...fallback, ...settings, whatsappNumber: settings.whatsappNumber || fallback.whatsappNumber }
  } catch {
    return fallback
  }
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((product) => product.slug === slug)
}

export async function getCollection(category: Product['category']) {
  return (await getProducts()).filter((product) => product.category === category)
}

export async function getCollectionByTag(tag: ProductSubcategory) {
  return (await getProducts()).filter((product) => product.collectionTag === tag)
}

export function formatPrice(price: number | null) {
  return price === null ? null : new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
}

export type SizeProfile = {
  recommendedSize: string
  altSize?: string
  fitAdvice: string
  confidence: number
  heightCm: number
  weightKg: number
  shirtSize: string
  morphology: string
  easeZone: string
  chestCm?: number
  waistCm?: number
  shoulderCm?: number
  inseamCm?: number
  updatedAt: string
}

export function computeRecommendedSuitSize(input: {
  knownSize: string
  heightCm: number
  weightKg: number
  shirtSize: string
  morphology: string
  easeZone: string
  fitPreference: string
  chestCm?: number
  waistCm?: number
}): { recommendedSize: string; altSize?: string; fitAdvice: string; confidence: number } {
  // If user entered exact chest measurement in cm, European suit size is roughly chestCm / 2
  if (input.chestCm && input.chestCm >= 86 && input.chestCm <= 130) {
    let raw = Math.round(input.chestCm / 2)
    if (raw % 2 !== 0) raw += 1
    if (input.waistCm && input.waistCm > input.chestCm - 8) raw += 2
    const clamped = Math.max(44, Math.min(60, raw))
    return {
      recommendedSize: String(clamped),
      altSize: clamped < 60 ? String(clamped + 2) : undefined,
      fitAdvice:
        'Basé sur votre tour de poitrine tailleur exact. Nos pantalons disposent de pattes de serrage latérales (+/– 4 cm) et d’une réserve d’ourlet.',
      confidence: 98,
    }
  }

  // Otherwise calculate from height, weight, shirtSize, morphology, easeZone, and fitPreference (Moubarak Size Assistant logic)
  const shirtMap: Record<string, number> = {
    XS: 44,
    S: 46,
    M: 48,
    L: 50,
    XL: 52,
    '2XL': 56,
    '3XL': 58,
  }

  let baseFromWeight = 48
  if (input.weightKg < 60) baseFromWeight = 44
  else if (input.weightKg < 68) baseFromWeight = 46
  else if (input.weightKg < 76) baseFromWeight = 48
  else if (input.weightKg < 85) baseFromWeight = 50
  else if (input.weightKg < 94) baseFromWeight = 52
  else if (input.weightKg < 104) baseFromWeight = 54
  else if (input.weightKg < 114) baseFromWeight = 56
  else if (input.weightKg < 124) baseFromWeight = 58
  else baseFromWeight = 60

  // Height adjustment
  if (input.heightCm >= 188 && baseFromWeight < 52) baseFromWeight += 2
  if (input.heightCm <= 168 && baseFromWeight > 48) baseFromWeight -= 1

  const shirtBase = shirtMap[input.shirtSize] ?? baseFromWeight
  let score = (baseFromWeight * 0.6 + shirtBase * 0.4)

  // Morphology adjustments
  if (input.morphology === 'Mince') score -= 1
  if (input.morphology === 'Épaules larges') score += 1.2
  if (input.morphology === 'Ventre marqué') score += 1.5
  if (input.morphology === 'Forte carrure') score += 2
  if (input.morphology === 'Très forte carrure') score += 3.2

  // Ease zone adjustments
  if (input.easeZone === 'Épaules' || input.easeZone === 'Poitrine' || input.easeZone === 'Ventre') {
    score += 0.8
  }

  // Fit preference
  if (input.fitPreference === 'ajustee') score -= 0.6
  if (input.fitPreference === 'confort') score += 1.0

  // Anchor with knownSize if user provided one
  if (input.knownSize && input.knownSize !== 'unknown') {
    const known = Number(input.knownSize)
    if (!Number.isNaN(known)) {
      score = score * 0.55 + known * 0.45
    }
  }

  let evenSize = Math.round(score / 2) * 2
  evenSize = Math.max(44, Math.min(60, evenSize))

  const diff = score - evenSize
  let altSize: string | undefined
  if (diff > 0.5 && evenSize < 60) altSize = String(evenSize + 2)
  else if (diff < -0.5 && evenSize > 44) altSize = String(evenSize - 2)

  let fitAdvice =
    'Coupe équilibrée idéale pour votre carrure. Les pattes de serrage du pantalon ajusteront la taille avec précision.'
  if (input.morphology === 'Épaules larges' || input.easeZone === 'Épaules') {
    fitAdvice =
      'Taille optimisée pour libérer la ligne d’épaules sur nos coupes croisées « Le Diplomate » et vestes Super 200’s.'
  } else if (input.morphology === 'Ventre marqué' || input.easeZone === 'Ventre') {
    fitAdvice =
      'Taille privilégiant l’aisance au boutonnage de la veste tout en conservant une jambe fuselée.'
  }

  return {
    recommendedSize: String(evenSize),
    altSize,
    fitAdvice,
    confidence: 95,
  }
}

const DEFAULT_WHATSAPP = process.env.NEXT_PUBLIC_AMPA_WHATSAPP_NUMBER || '221784211649'

function formatWhatsAppDisplay(digits: string) {
  // Numéro sénégalais : +221 78 421 16 49
  if (/^221\d{9}$/.test(digits)) {
    return `+221 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`
  }
  return `+${digits}`
}

// Liaisons « live » : configureWhatsApp() les met à jour avec le numéro réglé dans le back-office.
export let AMPA_WHATSAPP_RAW = DEFAULT_WHATSAPP.replace(/\D/g, '')
export let AMPA_WHATSAPP_DISPLAY = formatWhatsAppDisplay(AMPA_WHATSAPP_RAW)

export function configureWhatsApp(number?: string) {
  const digits = number?.replace(/\D/g, '')
  if (!digits || digits === AMPA_WHATSAPP_RAW) return
  AMPA_WHATSAPP_RAW = digits
  AMPA_WHATSAPP_DISPLAY = formatWhatsAppDisplay(digits)
}

export function getWhatsAppUrl(message?: string) {
  const base = `https://wa.me/${AMPA_WHATSAPP_RAW}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const DAKAR_ZONES = [
  { id: 'plateau-medina', label: 'Dakar Plateau / Médina / Fann / Point E', delay: 'Livraison Express sous 3h à 12h', fee: 2000 },
  { id: 'almadies-mermoz', label: 'Almadies / Ngor / Ouakam / Mermoz / Sacré-Cœur', delay: 'Livraison Express sous 6h à 24h', fee: 2500 },
  { id: 'parcelles-vdn', label: 'VDN / Cité Keur Gorgui / Maristes / Parcelles', delay: 'Livraison Express sous 24h', fee: 2500 },
  { id: 'banlieue-pikine', label: 'Pikine / Guédiawaye / Thiaroye / Keur Massar', delay: 'Livraison sous 24h', fee: 3000 },
  { id: 'rufisque-diamniadio', label: 'Rufisque / Diamniadio / Saly / Thiès', delay: 'Livraison sous 24h à 48h', fee: 4500 },
  { id: 'retrait-showroom', label: 'Retrait & Essayage au Showroom Dakar (Avec retouche 30 min)', delay: 'Disponible immédiatement', fee: 0 },
  { id: 'regions-diaspora', label: 'Autres Régions Sénégal & Expédition Internationale (DHL)', delay: 'Expédition sous 48h à 72h', fee: 10000 },
]
