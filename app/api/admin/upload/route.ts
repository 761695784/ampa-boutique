import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { NextResponse } from 'next/server'

const MAX_BYTES = 8 * 1024 * 1024
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads')

function detectExt(buffer: Buffer): string | null {
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return '.png'
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return '.jpg'
  if (buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP') {
    return '.webp'
  }
  return null
}

/**
 * Téléverse une photo depuis l'espace d'administration (téléphone ou ordinateur),
 * la renomme proprement en `ampa-<ref>-<timestamp>.<ext>` (jamais le nom/code fournisseur)
 * et renvoie son chemin public exploitable par Next/Image.
 */
export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file')
    const referenceRaw = String(formData.get('reference') || 'piece')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Aucun fichier reçu.' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      return NextResponse.json({ error: 'Image vide ou trop lourde (8 Mo maximum).' }, { status: 413 })
    }

    const ext = detectExt(buffer)
    if (!ext) {
      return NextResponse.json(
        { error: 'Format non supporté. Utilisez JPG, PNG ou WEBP.' },
        { status: 400 }
      )
    }

    const safeRef =
      referenceRaw
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 28) || 'piece'

    const filename = `ampa-${safeRef}-${Date.now()}${ext}`
    await mkdir(UPLOADS_DIR, { recursive: true })
    await writeFile(path.join(UPLOADS_DIR, filename), buffer)

    return NextResponse.json({
      ok: true,
      url: `/uploads/${filename}`,
    })
  } catch (err) {
    console.error('[api/admin/upload POST]', err)
    return NextResponse.json({ error: 'Échec de l’envoi de l’image.' }, { status: 500 })
  }
}
