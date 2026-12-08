/**
 * Règles de catalogue AMPA (côté front).
 *
 * La source de vérité, ce sont les variantes : une combinaison coloris × formule × taille,
 * avec son propre prix (FCFA, entier) et sa propre disponibilité. Tout le reste (prix d'appel,
 * coloris visibles, tailles proposées) en est déduit ici, avec les mêmes règles que le back-office :
 *  - une combinaison sans prix validé, ou indisponible, ne peut pas être commandée ;
 *  - un coloris sans aucune combinaison commandable n'est pas affiché ;
 *  - le prix d'appel (« dès … ») est le prix le plus bas de la formule principale,
 *    c'est-à-dire la première formule, dans l'ordre, qui a des combinaisons commandables.
 */

export type VariantAvailability = 'in_stock' | 'on_order' | 'unavailable'

export type ProductVariant = {
  /** Identifiant du coloris (ProductColor.id, ou son nom à défaut). */
  color: string
  /** Identifiant de la formule (ProductFormula.id). */
  formula: string
  size: string
  /** Prix en FCFA. null = prix pas encore validé par le vendeur. */
  price: number | null
  availability: VariantAvailability
  /** Stock physique détenu à Dakar (piloté dans l'admin, facultatif). */
  localStock?: number
  /** Quantité catalogue fournisseur à la dernière synchro (interne admin). */
  supplierQty?: number
}

type ColorLike = { id?: string; name: string }
type FormulaLike = { id: string }
type CatalogProduct = {
  colors: ColorLike[]
  formulas?: FormulaLike[]
  variants?: ProductVariant[]
}

export const colorKey = (color: ColorLike) => color.id ?? color.name

export function isOrderable(variant: ProductVariant | undefined): variant is ProductVariant & { price: number } {
  return (
    !!variant &&
    typeof variant.price === 'number' &&
    Number.isInteger(variant.price) &&
    variant.price > 0 &&
    variant.availability !== 'unavailable'
  )
}

export function orderableVariants(product: { variants?: ProductVariant[] }) {
  return (product.variants ?? []).filter(isOrderable)
}

/** Ordre de tri des tailles : numériques (44…64) puis lettres (S…XXL). */
const LETTER_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', 'XXXL']
export function compareSizes(a: string, b: string) {
  const na = Number(a)
  const nb = Number(b)
  const aNum = !Number.isNaN(na)
  const bNum = !Number.isNaN(nb)
  if (aNum && bNum) return na - nb
  if (aNum) return -1
  if (bNum) return 1
  const ia = LETTER_SIZES.indexOf(a.toUpperCase())
  const ib = LETTER_SIZES.indexOf(b.toUpperCase())
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b)
}

export function visibleColors<C extends ColorLike>(product: { colors: C[]; variants?: ProductVariant[] }): C[] {
  const keys = new Set(orderableVariants(product).map((v) => v.color))
  return product.colors.filter((c) => keys.has(colorKey(c)))
}

/** Formules commandables (dans l'ordre du back-office), éventuellement pour un coloris donné. */
export function orderableFormulas<F extends FormulaLike>(
  product: { formulas?: F[]; variants?: ProductVariant[] },
  colorId?: string
): F[] {
  const variants = orderableVariants(product).filter((v) => !colorId || v.color === colorId)
  const keys = new Set(variants.map((v) => v.formula))
  return (product.formulas ?? []).filter((f) => keys.has(f.id))
}

/** Formule principale : la première formule, dans l'ordre, qui a des combinaisons commandables. */
export function mainFormula<F extends FormulaLike>(product: { formulas?: F[]; variants?: ProductVariant[] }): F | undefined {
  return orderableFormulas(product)[0]
}

/** Prix le plus bas parmi les combinaisons commandables qui correspondent au filtre. */
export function lowestPrice(
  product: CatalogProduct,
  filter: { color?: string; formula?: string } = {}
): number | null {
  const prices = orderableVariants(product)
    .filter((v) => (!filter.color || v.color === filter.color) && (!filter.formula || v.formula === filter.formula))
    .map((v) => v.price)
  return prices.length ? Math.min(...prices) : null
}

/** Prix d'appel « dès … » : le plus bas de la formule principale (jamais celui du gilet seul). */
export function fromPrice(product: CatalogProduct): number | null {
  const main = mainFormula(product)
  return main ? lowestPrice(product, { formula: main.id }) : null
}

export function findVariant(product: CatalogProduct, color: string, formula: string, size: string) {
  return (product.variants ?? []).find((v) => v.color === color && v.formula === formula && v.size === size)
}

/** Toutes les tailles connues pour un coloris et une formule, avec leur combinaison (commandable ou non). */
export function sizeOptions(product: CatalogProduct, color: string, formula: string) {
  const variants = (product.variants ?? []).filter((v) => v.color === color && v.formula === formula)
  return [...variants]
    .sort((a, b) => compareSizes(a.size, b.size))
    .map((v) => ({ size: v.size, variant: v, orderable: isOrderable(v) }))
}

/** Tailles commandables, tous coloris et formules confondus (pour les filtres de collection). */
export function orderableSizes(product: CatalogProduct): string[] {
  return Array.from(new Set(orderableVariants(product).map((v) => v.size))).sort(compareSizes)
}

export function availabilityLabel(availability: VariantAvailability, onOrderDelay?: string) {
  switch (availability) {
    case 'in_stock':
      return 'Disponible à Dakar'
    case 'on_order':
      return onOrderDelay ? `Sur commande · ${onOrderDelay}` : 'Sur commande'
    default:
      return 'Indisponible'
  }
}
