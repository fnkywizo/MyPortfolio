const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
export const siteUrl = (
  process.env.SITE_URL || (productionHost ? `https://${productionHost}` : 'https://anzhu.mov')
).replace(/\/+$/, '')
