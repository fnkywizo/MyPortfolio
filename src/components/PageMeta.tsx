import Head from 'next/head'
import { site } from '../site.config'

interface Props {
  title: string
  description: string
  path: string
  image?: string
  noindex?: boolean
}

export function PageMeta({ title, description, path, image, noindex }: Props) {
  const url = new URL(path, site.url).href
  const preview = new URL(image || '/og.jpg', site.url).href
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex' : 'index,follow'} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={preview} />
      <meta name="twitter:card" content="summary_large_image" />
    </Head>
  )
}
