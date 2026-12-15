import { siteUrl } from './scripts/site-url.mjs'

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  devIndicators: false,
  env: { NEXT_PUBLIC_SITE_URL: siteUrl },
  async rewrites() {
    return [{ source: '/admin', destination: '/admin/index.html' }]
  },
}

export default config
