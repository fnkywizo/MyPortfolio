// Step 1 of "Log in with GitHub" for the /admin editor. Runs on Vercel.
import crypto from 'node:crypto'

export default function handler(req, res) {
  const clientId = process.env.GITHUB_CLIENT_ID
  res.setHeader('Cache-Control', 'no-store')
  if (!clientId || !process.env.GITHUB_CLIENT_SECRET) {
    res.status(503).send('Editor login is not configured. See the optional editor setup in README.md.')
    return
  }
  const state = crypto.randomBytes(16).toString('hex')
  // "repo" lets the editor save to a private repository; GITHUB_SCOPE=public_repo is enough for a public one.
  const scope = process.env.GITHUB_SCOPE || 'repo'
  res.setHeader('Set-Cookie', `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600`)
  res.redirect(302, `https://github.com/login/oauth/authorize?${new URLSearchParams({ client_id: clientId, scope, state })}`)
}
