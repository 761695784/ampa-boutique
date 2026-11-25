/**
 * Les photos produit sont servies par le back-office Laravel (public/media).
 * On autorise donc next/image à les charger depuis AMPA_MEDIA_URL (ou, à défaut, AMPA_API_URL).
 */
const mediaPatterns = [process.env.AMPA_MEDIA_URL, process.env.AMPA_API_URL]
  .filter(Boolean)
  .map((value) => {
    const url = new URL(value)
    return {
      protocol: url.protocol.replace(':', ''),
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: '/**',
    }
  })

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: mediaPatterns,
    // En local, le back-office tourne sur localhost:8000 : Next 16 refuse sinon d'optimiser ces images.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
  },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
      { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
    ] }]
  },
}

export default nextConfig
