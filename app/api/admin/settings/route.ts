import { NextResponse } from 'next/server'
import { saveAdminSettings } from '@/lib/catalog-server'
import type { StoreSettings } from '@/lib/products'

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<StoreSettings>
    const settings = await saveAdminSettings(body)
    return NextResponse.json({ ok: true, settings })
  } catch (err) {
    console.error('[api/admin/settings POST]', err)
    return NextResponse.json({ error: 'Impossible de sauvegarder les réglages.' }, { status: 500 })
  }
}
