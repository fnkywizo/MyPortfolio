#!/usr/bin/env node
/**
 * npm run content:sitemap  (runs automatically before "npm run build")
 * Writes public/sitemap.xml and public/robots.txt from src/content/projects/.
 * Set SITE_URL to override the domain.
 */
import { readdirSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { siteUrl as site } from './site-url.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.join(root, 'src/content/projects')
const projects = (existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith('.json')).map((f) => ({ slug: f.replace(/\.json$/, '') }))
const today = new Date().toISOString().slice(0, 10)

const urls = ['/', '/work', '/dump', '/films', '/about', '/contact', ...projects.map((p) => `/work/${p.slug}`)]
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site}${u === '/' ? '/' : u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`
writeFileSync(path.join(root, 'public/sitemap.xml'), xml)
writeFileSync(path.join(root, 'public/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${site}/sitemap.xml\n`)
console.log(`sitemap: ${urls.length} urls -> public/sitemap.xml`)
