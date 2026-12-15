#!/usr/bin/env node
/**
 * npm run images
 *
 * Scans public/images for new or changed originals and, for each one:
 *   - writes a 1200px WebP thumbnail to public/images/thumbs/
 *   - records width / height / thumbnail width and a tiny blur placeholder
 *     in src/content/media-meta.json
 *
 * The site reads that sidecar so every frame reserves its exact aspect ratio
 * before it loads (no layout shift) and fades up from the blur.
 * You never edit media-meta.json by hand.
 *
 * On a deploy (Vercel / CI) it also shrinks oversized originals (over 2400 px or 500 KB) in the
 * build copy only, so photos uploaded straight from a phone stay fast. Your repo is never changed.
 *
 * Flags:  --force   regenerate everything
 */
import { readdir, stat, mkdir, writeFile, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const imgDir = path.join(root, 'public', 'images')
const thumbDir = path.join(imgDir, 'thumbs')
const metaFile = path.join(root, 'src', 'content', 'media-meta.json')
const deploy = Boolean(process.env.VERCEL || process.env.CI)
const force = process.argv.includes('--force') || deploy
const MAX_LONG = 2400
const MAX_BYTES = 500 * 1024
const THUMB_W = 1200
const EXT = new Set(['.webp', '.jpg', '.jpeg', '.png', '.avif'])

await mkdir(thumbDir, { recursive: true })
const prev = existsSync(metaFile) ? JSON.parse(await readFile(metaFile, 'utf8')) : {}
const meta = {}
const files = (await readdir(imgDir)).filter((f) => EXT.has(path.extname(f).toLowerCase())).sort()

async function shrinkInPlace(file, bytes) {
  const ext = path.extname(file).toLowerCase()
  const m = await sharp(file, { failOn: 'none' }).metadata()
  const long = Math.max(m.width ?? 0, m.height ?? 0)
  if (long <= MAX_LONG && bytes <= MAX_BYTES && !m.orientation) return
  let img = sharp(file, { failOn: 'none' }).rotate().resize({ width: MAX_LONG, height: MAX_LONG, fit: 'inside', withoutEnlargement: true })
  if (ext === '.jpg' || ext === '.jpeg') img = img.jpeg({ quality: 82, mozjpeg: true })
  else if (ext === '.png') img = img.png({ compressionLevel: 9 })
  else if (ext === '.avif') img = img.avif({ quality: 55 })
  else img = img.webp({ quality: 80 })
  const out = await img.toBuffer()
  if (out.length < bytes || long > MAX_LONG || m.orientation) await writeFile(file, out)
}

let made = 0
for (const f of files) {
  const src = path.join(imgDir, f)
  const base = path.parse(f).name
  const thumb = path.join(thumbDir, `${base}.webp`)
  const key = `/images/${f}`
  const srcStat = await stat(src)
  const fresh =
    !force && prev[key] && existsSync(thumb) && (await stat(thumb)).mtimeMs >= srcStat.mtimeMs
  if (fresh) {
    meta[key] = prev[key]
    continue
  }
  if (deploy) await shrinkInPlace(src, srcStat.size)
  const input = sharp(src, { failOn: 'none' }).rotate()
  const info = await input.metadata()
  const w = info.autoOrient?.width ?? info.width
  const h = info.autoOrient?.height ?? info.height
  const tw = Math.min(THUMB_W, w)
  const th = Math.round((h * tw) / w)
  await sharp(src, { failOn: 'none' }).rotate().resize({ width: tw }).webp({ quality: 70 }).toFile(thumb)
  const blurBuf = await sharp(src, { failOn: 'none' }).rotate().resize({ width: 24 }).blur(1).webp({ quality: 40 }).toBuffer()
  meta[key] = { w, h, tw, th, blur: `data:image/webp;base64,${blurBuf.toString('base64')}` }
  made++
}

await writeFile(metaFile, JSON.stringify(meta) + '\n')
console.log(`images: ${files.length} scanned, ${made} processed, meta -> src/content/media-meta.json`)
