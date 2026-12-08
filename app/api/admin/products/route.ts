import { NextResponse } from 'next/server'
import {
  deleteAdminProduct,
  getAdminCatalog,
  resetAdminCatalog,
  upsertAdminProduct,
} from '@/lib/catalog-server'
import type { Product } from '@/lib/products'

export async function GET() {
  try {
    const data = await getAdminCatalog()
    return NextResponse.json(data)
  } catch (err) {
    console.error('[api/admin/products GET]', err)
    return NextResponse.json({ error: 'Impossible de charger le catalogue.' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { action?: 'reset'; product?: Product }
    if (body.action === 'reset') {
      const products = await resetAdminCatalog()
      return NextResponse.json({ ok: true, products })
    }
    if (!body.product || !body.product.slug || !body.product.name) {
      return NextResponse.json({ error: 'Produit invalide (nom et slug requis).' }, { status: 400 })
    }
    const saved = await upsertAdminProduct(body.product)
    return NextResponse.json({ ok: true, product: saved })
  } catch (err) {
    console.error('[api/admin/products POST]', err)
    return NextResponse.json({ error: 'Erreur lors de la sauvegarde du produit.' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const slug = searchParams.get('slug')
    if (!slug) {
      return NextResponse.json({ error: 'Paramètre slug manquant.' }, { status: 400 })
    }
    await deleteAdminProduct(slug)
    return NextResponse.json({ ok: true, slug })
  } catch (err) {
    console.error('[api/admin/products DELETE]', err)
    return NextResponse.json({ error: 'Erreur lors de la suppression.' }, { status: 500 })
  }
}
