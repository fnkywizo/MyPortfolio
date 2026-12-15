// Step 2: GitHub sends the visitor back here. We swap the one-time code for a token
// and hand it to the editor window. Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.

function page(status, payload) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`
  // JSON.stringify twice so the text is a safe JS string; escape "<" so it can't close the script tag.
  const safe = JSON.stringify(message).replace(/</g, '\\u003c')
  return `<!doctype html><html><body><script>
(function () {
  var msg = ${safe};
  function receive(e) {
    if (e.source !== window.opener || e.origin !== window.location.origin) return;
    window.opener.postMessage(msg, window.location.origin);
    window.removeEventListener('message', receive, false);
    window.close();
  }
  window.addEventListener('message', receive, false);
  window.opener && window.opener.postMessage('authorizing:github', window.location.origin);
})();
</script><p>Signing you in…</p></body></html>`
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Set-Cookie', 'oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=0')
  const fail = (m) => res.status(200).send(page('error', { message: m }))

  const { code, state } = req.query || {}
  const expected = req.cookies.oauth_state
  if (!code || !state || !expected || state !== expected) return fail('Login expired or was not started from this site. Close this window and try again.')

  const { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret } = process.env
  if (!id || !secret) return fail('GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET are not set on the server.')

  try {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: id, client_secret: secret, code }),
    })
    const data = await r.json()
    if (!data.access_token) return fail(data.error_description || data.error || 'GitHub did not return a token.')
    res.status(200).send(page('success', { token: data.access_token, provider: 'github' }))
  } catch (e) {
    fail('Could not reach GitHub. Try again.')
  }
}
