import { timingSafeEqual } from 'crypto'
import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { PRODUCTS_CACHE_TAG } from '@/lib/products'

/**
 * Appelée par le back-office Laravel après chaque modification du catalogue ou des réglages
 * (prix, disponibilité, publication, numéro WhatsApp…), pour que le site affiche tout de suite
 * les nouvelles données au lieu d'attendre l'expiration du cache (5 minutes).
 *
 *   POST /api/revalidate
 *   Authorization: Bearer <REVALIDATE_SECRET>
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'REVALIDATE_SECRET manquant' }, { status: 500 })
  }

  const header = req.headers.get('authorization') ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const expected = Buffer.from(secret)
  const given = Buffer.from(token)
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 })
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() })
}
