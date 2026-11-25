import { NextResponse } from 'next/server'
import path from 'path'
import { readFile } from 'fs/promises'

type TryOnSuccess = {
  imageDataUrl: string
  engine: 'gemini' | 'idm-vton'
}

/**
 * Helper: Call a public Gradio Virtual Try-On Space (IDM-VTON) via standard HTTP + SSE.
 * Works 100% free without requiring Google Cloud paid billing.
 */
async function runFreeIdmVton(params: {
  spaceBaseUrl: string
  userBuffer: Buffer
  userMime: string
  suitBuffer: Buffer
  suitMime: string
  garmentDescription: string
  hfToken?: string
}): Promise<string | null> {
  const {
    spaceBaseUrl,
    userBuffer,
    userMime,
    suitBuffer,
    suitMime,
    garmentDescription,
    hfToken,
  } = params

  const authHeaders: Record<string, string> = hfToken
    ? { Authorization: `Bearer ${hfToken}` }
    : {}

  // Detect whether Space uses Gradio 5 (/gradio_api) or Gradio 4 root paths
  let apiPrefix = `${spaceBaseUrl}/gradio_api`
  const probe = await fetch(`${apiPrefix}/info`, {
    method: 'GET',
    headers: authHeaders,
    signal: AbortSignal.timeout(8000),
  }).catch(() => null)

  if (!probe || !probe.ok) {
    apiPrefix = spaceBaseUrl
  }

  const uploadSingle = async (buf: Buffer, mime: string, filename: string): Promise<string> => {
    const fd = new FormData()
    const blob = new Blob([new Uint8Array(buf)], { type: mime })
    fd.append('files', blob, filename)

    const upRes = await fetch(`${apiPrefix}/upload`, {
      method: 'POST',
      headers: authHeaders,
      body: fd,
      signal: AbortSignal.timeout(20000),
    })
    if (!upRes.ok) {
      throw new Error(`Upload failed (${upRes.status})`)
    }
    const paths = (await upRes.json()) as string[]
    if (!Array.isArray(paths) || !paths[0]) {
      throw new Error('Empty upload path')
    }
    return paths[0]
  }

  const [humanServerPath, garmentServerPath] = await Promise.all([
    uploadSingle(userBuffer, userMime, 'client.jpg'),
    uploadSingle(suitBuffer, suitMime, 'ampa-suit.png'),
  ])

  const makeFileData = (p: string, mime: string) => ({
    path: p,
    meta: { _type: 'gradio.FileData' },
    mime_type: mime,
  })

  const callRes = await fetch(`${apiPrefix}/call/tryon`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
    },
    body: JSON.stringify({
      data: [
        {
          background: makeFileData(humanServerPath, userMime),
          layers: [],
          composite: null,
        },
        makeFileData(garmentServerPath, suitMime),
        garmentDescription,
        true, // auto-masking
        true, // auto-crop & paste back
        30,   // denoise steps
        42,   // seed
      ],
    }),
    signal: AbortSignal.timeout(20000),
  })

  if (!callRes.ok) {
    throw new Error(`Queue call failed (${callRes.status})`)
  }

  const callJson = (await callRes.json()) as { event_id?: string }
  if (!callJson?.event_id) {
    throw new Error('Missing Gradio event_id')
  }

  // Stream SSE result (allow up to 90s for GPU queue + diffusion steps)
  const sseRes = await fetch(`${apiPrefix}/call/tryon/${callJson.event_id}`, {
    method: 'GET',
    headers: authHeaders,
    signal: AbortSignal.timeout(95000),
  })

  if (!sseRes.ok || !sseRes.body) {
    throw new Error(`SSE stream failed (${sseRes.status})`)
  }

  const sseText = await sseRes.text()
  const lines = sseText.split('\n')
  let lastEvent = ''

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.startsWith('event:')) {
      lastEvent = line.slice(6).trim()
    } else if (line.startsWith('data:')) {
      const payloadStr = line.slice(5).trim()
      if (lastEvent === 'error') {
        throw new Error(payloadStr || 'Erreur GPU distante')
      }
      if (lastEvent === 'complete') {
        const parsed = JSON.parse(payloadStr)
        const firstOutput = Array.isArray(parsed) ? parsed[0] : parsed
        const remoteUrl: string | undefined =
          firstOutput?.url ||
          (firstOutput?.path
            ? `${apiPrefix}/file=${firstOutput.path}`
            : undefined)

        if (remoteUrl) {
          const imgRes = await fetch(remoteUrl, {
            headers: authHeaders,
            signal: AbortSignal.timeout(20000),
          })
          if (imgRes.ok) {
            const arr = await imgRes.arrayBuffer()
            const outMime = imgRes.headers.get('content-type') || 'image/webp'
            return `data:${outMime};base64,${Buffer.from(arr).toString('base64')}`
          }
        }
      }
    }
  }

  return null
}

// ---------------------------------------------------------------------------
// Garde-fous : cette route est publique et consomme des quotas payants.
// ---------------------------------------------------------------------------

/** Taille maximale d'une photo envoyée (en octets, après décodage). */
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
/** Essais autorisés par adresse IP et par fenêtre de temps. */
const RATE_LIMIT = Number(process.env.TRYON_RATE_LIMIT || 5)
const RATE_WINDOW_MS = 60 * 60 * 1000
/** Plafond global d'essais par jour, toutes adresses confondues. */
const DAILY_CAP = Number(process.env.TRYON_DAILY_CAP || 150)

const hits = new Map<string, number[]>()
let dailyCount = 0
let dailyResetAt = Date.now() + 24 * 60 * 60 * 1000

function clientIp(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'inconnu'
}

function consumeQuota(ip: string): 'ok' | 'ip' | 'daily' {
  const now = Date.now()
  if (now > dailyResetAt) {
    dailyCount = 0
    dailyResetAt = now + 24 * 60 * 60 * 1000
    hits.clear()
  }
  if (dailyCount >= DAILY_CAP) return 'daily'
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent)
    return 'ip'
  }
  recent.push(now)
  hits.set(ip, recent)
  dailyCount += 1
  return 'ok'
}

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const PUBLIC_DIR = path.join(process.cwd(), 'public')

/** Origines autorisées pour les photos produit (le back-office Laravel qui les sert). */
function allowedMediaOrigins() {
  return [process.env.AMPA_API_URL, process.env.AMPA_MEDIA_URL]
    .filter((v): v is string => !!v)
    .map((v) => {
      try {
        return new URL(v).origin
      } catch {
        return null
      }
    })
    .filter((v): v is string => !!v)
}

function mimeFromBuffer(buffer: Buffer) {
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return 'image/png'
  if (buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP') return 'image/webp'
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return 'image/jpeg'
  return null
}

/**
 * Charge la photo du vêtement de référence, uniquement depuis :
 *  - le dossier public/ du site (chemin relatif, sans remonter d'un dossier),
 *  - ou le serveur de médias du back-office (AMPA_API_URL / AMPA_MEDIA_URL).
 */
async function loadSuitImage(ref: string): Promise<{ buffer: Buffer; mime: string } | null> {
  if (/^https?:\/\//i.test(ref)) {
    const url = new URL(ref)
    if (!allowedMediaOrigins().includes(url.origin)) return null
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
    if (!res.ok) return null
    const buffer = Buffer.from(await res.arrayBuffer())
    if (buffer.length > MAX_IMAGE_BYTES) return null
    const mime = mimeFromBuffer(buffer)
    return mime ? { buffer, mime } : null
  }

  const relative = decodeURIComponent(ref.split('?')[0]).replace(/^\/+/, '')
  const absolute = path.resolve(PUBLIC_DIR, relative)
  if (!absolute.startsWith(PUBLIC_DIR + path.sep)) return null
  if (!IMAGE_EXTENSIONS.has(path.extname(absolute).toLowerCase())) return null
  const buffer = await readFile(absolute).catch(() => null)
  if (!buffer || buffer.length > MAX_IMAGE_BYTES) return null
  const mime = mimeFromBuffer(buffer)
  return mime ? { buffer, mime } : null
}

export async function POST(req: Request) {
  const quota = consumeQuota(clientIp(req))
  if (quota !== 'ok') {
    return NextResponse.json(
      {
        error: 'RATE_LIMITED',
        message:
          quota === 'ip'
            ? 'Vous avez atteint la limite d’essais pour le moment. Réessayez dans une heure.'
            : 'L’essayage virtuel a atteint sa limite du jour. Réessayez demain ou écrivez-nous sur WhatsApp.',
      },
      { status: 429 }
    )
  }

  try {
    const body = await req.json()
    const {
      userPhotoDataUrl,
      suitImagePath,
      productName,
      colorName,
      fabric,
      cut,
    } = body as {
      userPhotoDataUrl?: string
      suitImagePath?: string
      productName?: string
      colorName?: string
      fabric?: string
      cut?: string
    }

    if (!userPhotoDataUrl || !userPhotoDataUrl.startsWith('data:image/')) {
      return NextResponse.json(
        { error: 'INVALID_USER_PHOTO', message: 'Veuillez d’abord importer votre photo.' },
        { status: 400 }
      )
    }

    const match = userPhotoDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/)
    if (!match) {
      return NextResponse.json(
        { error: 'INVALID_BASE64', message: 'Format de photo non reconnu.' },
        { status: 400 }
      )
    }
    const userMimeType = match[1]
    const userBase64 = match[2]
    const userBuffer = Buffer.from(userBase64, 'base64')
    if (userBuffer.length > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: 'PHOTO_TOO_LARGE', message: 'Votre photo est trop lourde (8 Mo maximum).' },
        { status: 413 }
      )
    }

    // Read reference suit image from public/
    let suitBase64 = ''
    let suitMimeType = 'image/jpeg'
    let suitBuffer: Buffer = Buffer.alloc(0)

    if (suitImagePath && suitImagePath.startsWith('data:image/')) {
      const sMatch = suitImagePath.match(/^data:(image\/(?:png|jpe?g|webp));base64,(.+)$/)
      if (sMatch) {
        suitBuffer = Buffer.from(sMatch[2], 'base64')
        if (suitBuffer.length <= MAX_IMAGE_BYTES) {
          suitMimeType = sMatch[1]
          suitBase64 = sMatch[2]
        } else {
          suitBuffer = Buffer.alloc(0)
        }
      }
    } else if (suitImagePath) {
      const suit = await loadSuitImage(suitImagePath)
      if (!suit) {
        return NextResponse.json(
          { error: 'INVALID_SUIT_IMAGE', message: 'Photo du modèle introuvable.' },
          { status: 400 }
        )
      }
      suitBuffer = suit.buffer
      suitMimeType = suit.mime
      suitBase64 = suit.buffer.toString('base64')
    }

    // Les clés restent côté serveur : on n'accepte jamais une clé envoyée par le navigateur.
    const apiKey = (process.env.GEMINI_API_KEY || '').trim()
    const hfToken = (process.env.HF_TOKEN || '').trim()
    let geminiQuotaBlocked = false

    // ------------------------------------------------------------------
    // 1. PRIMARY ENGINE: Gemini Multimodal Image (if API key has quota)
    // ------------------------------------------------------------------
    if (apiKey) {
      const prompt = [
        'Photorealistic luxury menswear Virtual Try-On:',
        'Image 1 is the client. Image 2 is the reference tailored suit from Maison AMPA Dakar.',
        `Dress the exact person from Image 1 in the exact garment from Image 2 (${productName || 'Luxury tailored suit'}, color: ${colorName || 'classic'}, fabric: ${fabric || "Super 200's wool"}, cut: ${cut || 'tailored'}).`,
        'Preserve 100% of the client identity from Image 1 (exact face, skin tone, hair, expression, proportions).',
        'Reproduce the exact suit color, lapel, shirt, and tie from Image 2 in a warm sunlit luxury showroom in Dakar. Clean 3:4 portrait photograph, no text.',
      ].join('\n')

      const parts: Array<Record<string, unknown>> = [
        { inlineData: { mimeType: userMimeType, data: userBase64 } },
      ]
      if (suitBase64) {
        parts.push({ inlineData: { mimeType: suitMimeType, data: suitBase64 } })
      }
      parts.push({ text: prompt })

      for (const modelId of [
        'gemini-3.1-flash-image-preview',
        'gemini-3.1-flash-lite-image-preview',
      ]) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts }],
            generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
          }),
        }).catch(() => null)

        if (response && response.ok) {
          const data = await response.json()
          const candidateParts = data?.candidates?.[0]?.content?.parts || []
          const imagePart = candidateParts.find(
            (p: { inlineData?: { mimeType?: string; data?: string } }) => p?.inlineData?.data
          )
          if (imagePart?.inlineData?.data) {
            const outMime = imagePart.inlineData.mimeType || 'image/png'
            const resPayload: TryOnSuccess = {
              imageDataUrl: `data:${outMime};base64,${imagePart.inlineData.data}`,
              engine: 'gemini',
            }
            return NextResponse.json(resPayload)
          }
        } else if (response && response.status === 429) {
          geminiQuotaBlocked = true
        }
      }
    }

    // ------------------------------------------------------------------
    // 2. AUTOMATIC FREE FALLBACK ENGINE: IDM-VTON (Hugging Face Spaces)
    //    Triggered automatically when GEMINI_API_KEY is on Free Tier (limit: 0)
    //    or not configured at all!
    // ------------------------------------------------------------------
    if (suitBuffer.length > 0) {
      const garmentDescription = `${productName || 'Luxury tailored men suit jacket'}, ${colorName || ''} ${fabric || 'wool bespoke blazer and shirt'}`.trim()

      const vtonSpaces = [
        'https://yisol-idm-vton.hf.space',
        'https://nymbo-virtual-try-on.hf.space',
      ]

      let lastVtonErr = ''
      for (const spaceUrl of vtonSpaces) {
        try {
          const vtonDataUrl = await runFreeIdmVton({
            spaceBaseUrl: spaceUrl,
            userBuffer,
            userMime: userMimeType,
            suitBuffer,
            suitMime: suitMimeType,
            garmentDescription,
            hfToken: hfToken || undefined,
          })
          if (vtonDataUrl) {
            const resPayload: TryOnSuccess = {
              imageDataUrl: vtonDataUrl,
              engine: 'idm-vton',
            }
            return NextResponse.json(resPayload)
          }
        } catch (vErr) {
          lastVtonErr = vErr instanceof Error ? vErr.message : String(vErr)
        }
      }

      // Friendly, non-technical French guidance if both engines hit free-tier limits
      const needsHfTokenHint =
        lastVtonErr.toLowerCase().includes('quota') ||
        lastVtonErr.toLowerCase().includes('zerogpu') ||
        lastVtonErr.includes('429')

      if (needsHfTokenHint || geminiQuotaBlocked) {
        console.warn('[try-on] quota atteint', { geminiQuotaBlocked, lastVtonErr })
      }
      return NextResponse.json(
        {
          error: 'UPSTREAM_BUSY',
          message:
            'L’essayage virtuel est très sollicité en ce moment. Réessayez dans quelques minutes.',
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      {
        error: 'NO_SUIT_IMAGE',
        message: 'Impossible de charger le visuel du costume sélectionné.',
      },
      { status: 400 }
    )
  } catch (err) {
    console.error('[try-on]', err)
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Erreur interne lors de la préparation de l’essayage.',
      },
      { status: 500 }
    )
  }
}
