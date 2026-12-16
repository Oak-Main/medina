import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const CANONICAL_ORIGIN = 'https://www.tasteofmedina.com'
const repoRoot = path.dirname(fileURLToPath(import.meta.url))
const aeoConfig = JSON.parse(readFileSync(path.join(repoRoot, 'aeo.config.json'), 'utf8'))

const AEO_MIRROR_ROUTES = (aeoConfig.pages ?? []).map((page) => ({
  source: page.path,
  md: page.path === '/' ? '/index.md' : `${page.path}.md`,
}))

/**
 * Case-insensitive Accept header matcher for text/markdown that respects
 * quality-factor rejection (`text/markdown;q=0` or `text/markdown; q=0.0`) so
 * `Accept: text/html, text/markdown;q=0` and normal browser requests always
 * serve HTML. Uses character classes so it works identically in Node.js RegExp
 * and Vercel Edge routers without inline `(?i)` flag syntax errors.
 */
const MARKDOWN_ACCEPT_REGEX =
  '.*[tT][eE][xX][tT]/[mM][aA][rR][kK][dD][oO][wW][nN](?!\\s*;\\s*[qQ]=0(?:\\.0+)?(?:\\s|,|$)).*'

const markdownHeaders = [
  { key: 'Content-Type', value: 'text/markdown; charset=utf-8' },
  { key: 'X-Robots-Tag', value: 'noindex' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
  },
  async rewrites() {
    return {
      beforeFiles: AEO_MIRROR_ROUTES.map(({ source, md }) => ({
        source,
        has: [{ type: 'header', key: 'accept', value: MARKDOWN_ACCEPT_REGEX }],
        destination: md,
      })),
    }
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Origin-Agent-Cluster', value: '?1' },
          {
            // Next's App Router streams inline bootstrap data. Keep this
            // deliberately narrow until a nonce-based, dynamic-rendering
            // migration is justified and tested.
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com/gtag/js; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com; media-src 'self'; worker-src 'self'; manifest-src 'self'; upgrade-insecure-requests; block-all-mixed-content",
          },
        ],
      },
      ...AEO_MIRROR_ROUTES.map(({ source, md }) => ({
        source,
        headers: [
          {
            key: 'Link',
            value: `<${CANONICAL_ORIGIN}${md}>; rel="alternate"; type="text/markdown"`,
          },
          { key: 'Vary', value: 'Accept' },
        ],
      })),
      ...AEO_MIRROR_ROUTES.map(({ source }) => ({
        source,
        has: [{ type: 'header', key: 'accept', value: MARKDOWN_ACCEPT_REGEX }],
        headers: markdownHeaders,
      })),
      {
        source: '/:path*.md',
        headers: markdownHeaders,
      },
      {
        source: '/llms.txt',
        headers: markdownHeaders,
      },
    ]
  },
}

export default nextConfig
