import { mkdir, readFile, rename, writeFile } from 'fs/promises'
import path from 'path'
import { revalidatePath, revalidateTag } from 'next/cache'
import {
  DEFAULT_DEMO_PRODUCTS,
  PRODUCTS_CACHE_TAG,
  getProducts as fetchRemoteProducts,
  getSettings as fetchRemoteSettings,
  isSellable,
  normalizeProduct,
  toPublicProduct,
  toStorefrontSummary,
  type Product,
  type StoreSettings,
} from './products'

type LocalCatalogFile = {
  version: 1
  updatedAt: string
  settings: StoreSettings
  products: Product[]
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_FILE = path.join(DATA_DIR, 'catalog-store.json')
const HAS_REMOTE_API = Boolean(process.env.AMPA_API_URL?.trim())

const DEFAULT_SETTINGS: StoreSettings = {
  whatsappNumber: process.env.NEXT_PUBLIC_AMPA_WHATSAPP_NUMBER || '221784211649',
  onOrderDelay: '10 à 15 jours',
}

async function readLocalStore(): Promise<LocalCatalogFile> {
  try {
    const raw = await readFile(STORE_FILE, 'utf8')
    const parsed = JSON.parse(raw) as Partial<LocalCatalogFile>
    if (Array.isArray(parsed.products) && parsed.products.length > 0) {
      return {
        version: 1,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        products: parsed.products,
      }
    }
  } catch {
    // Premier lancement sans fichier local : on démarre sur le catalogue de démonstration.
  }

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    settings: DEFAULT_SETTINGS,
    products: DEFAULT_DEMO_PRODUCTS,
  }
}

async function writeLocalStore(store: LocalCatalogFile): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true })
  const tmpFile = `${STORE_FILE}.${Date.now()}.tmp`
  await writeFile(tmpFile, JSON.stringify(store, null, 2), 'utf8')
  await rename(tmpFile, STORE_FILE)
}

function triggerStorefrontRevalidation(slug?: string) {
  try {
    revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 })
    revalidatePath('/')
    revalidatePath('/collections/costumes')
    revalidatePath('/collections/manteaux')
    revalidatePath('/essayage-virtuel')
    if (slug) revalidatePath(`/produit/${slug}`)
  } catch {
    // Hors contexte de requête Next.js (ex. script CLI) : on ignore sans bloquer.
  }
}

/** Tous les produits publiés et vendables (avec variantes, sans champs privés fournisseur). */
export async function getServerProducts(): Promise<Product[]> {
  if (HAS_REMOTE_API) {
    return fetchRemoteProducts()
  }
  const store = await readLocalStore()
  return store.products.map(normalizeProduct).filter(isSellable).map(toPublicProduct)
}

/** Versions légères sans matrice `variants[]` pour le layout global, les grilles et la recherche. */
export async function getServerProductSummaries(): Promise<Product[]> {
  const products = await getServerProducts()
  return products.map(toStorefrontSummary)
}

/** Produit détaillé (avec variantes). `includeDraft` autorise la prévisualisation depuis /admin. */
export async function getServerProduct(
  slug: string,
  options: { includeDraft?: boolean } = {}
): Promise<Product | undefined> {
  if (HAS_REMOTE_API) {
    const list = await fetchRemoteProducts()
    return list.find((p) => p.slug === slug)
  }

  const store = await readLocalStore()
  const raw = store.products.find((p) => p.slug === slug)
  if (!raw) return undefined
  const normalized = normalizeProduct(raw)
  if (!options.includeDraft && !isSellable(normalized)) return undefined
  return toPublicProduct(normalized)
}

export async function getServerCollection(category: Product['category']): Promise<Product[]> {
  const summaries = await getServerProductSummaries()
  return summaries.filter((p) => p.category === category)
}

export async function getServerSettings(): Promise<StoreSettings> {
  if (HAS_REMOTE_API) {
    return fetchRemoteSettings()
  }
  const store = await readLocalStore()
  return store.settings
}

/** Données complètes pour l'interface d'administration (inclut brouillons, archivés et réf. fournisseur). */
export async function getAdminCatalog(): Promise<{
  mode: 'local' | 'remote'
  products: Product[]
  settings: StoreSettings
}> {
  if (HAS_REMOTE_API) {
    const [products, settings] = await Promise.all([fetchRemoteProducts(), fetchRemoteSettings()])
    return { mode: 'remote', products, settings }
  }
  const store = await readLocalStore()
  return {
    mode: 'local',
    products: store.products.map(normalizeProduct),
    settings: store.settings,
  }
}

export async function upsertAdminProduct(input: Product): Promise<Product> {
  const store = await readLocalStore()
  const stamped: Product = {
    ...input,
    status: input.status ?? 'published',
    updatedAt: new Date().toISOString(),
  }
  const normalized = normalizeProduct(stamped)
  const idx = store.products.findIndex((p) => p.slug === normalized.slug)
  const nextProducts =
    idx >= 0
      ? store.products.map((p, i) => (i === idx ? normalized : p))
      : [normalized, ...store.products]

  await writeLocalStore({
    ...store,
    updatedAt: new Date().toISOString(),
    products: nextProducts,
  })
  triggerStorefrontRevalidation(normalized.slug)
  return normalized
}

export async function deleteAdminProduct(slug: string): Promise<void> {
  const store = await readLocalStore()
  await writeLocalStore({
    ...store,
    updatedAt: new Date().toISOString(),
    products: store.products.filter((p) => p.slug !== slug),
  })
  triggerStorefrontRevalidation(slug)
}

export async function resetAdminCatalog(): Promise<Product[]> {
  const store = await readLocalStore()
  const resetProducts = DEFAULT_DEMO_PRODUCTS.map(normalizeProduct)
  await writeLocalStore({
    ...store,
    updatedAt: new Date().toISOString(),
    products: resetProducts,
  })
  triggerStorefrontRevalidation()
  return resetProducts
}

export async function saveAdminSettings(partial: Partial<StoreSettings>): Promise<StoreSettings> {
  const store = await readLocalStore()
  const nextSettings: StoreSettings = {
    ...store.settings,
    ...partial,
    whatsappNumber: (partial.whatsappNumber || store.settings.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber).replace(/\D/g, ''),
  }
  await writeLocalStore({
    ...store,
    updatedAt: new Date().toISOString(),
    settings: nextSettings,
  })
  triggerStorefrontRevalidation()
  return nextSettings
}
