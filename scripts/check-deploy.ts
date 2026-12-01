/**
 * Checks the deployed website from the outside — run it after merging PR #1 (website without the app):
 *
 *   npm run check:deploy -- https://better-live-web.vercel.app https://better-live-app.vercel.app
 *
 * Read-only: only GET requests. The second address (the app) is optional; with it, the check also confirms that
 * old app addresses and sign-in links lead there.
 */
const [webArg, appArg] = process.argv.slice(2)
if (!webArg) {
  console.error('usage: npm run check:deploy -- <website URL> [app URL]')
  process.exit(2)
}
const web = webArg.replace(/\/$/, '')
const app = appArg?.replace(/\/$/, '')

let failures = 0
const check = (ok: boolean, msg: string) => {
  console.log(`${ok ? '✓' : '✗'} ${msg}`)
  if (!ok) failures++
}
const get = (path: string, redirect: RequestRedirect = 'manual') => fetch(web + path, { redirect })
const isRedirect = (s: number) => [301, 302, 303, 307, 308].includes(s)

async function main() {
  const home = await get('/', 'follow')
  check(home.status === 200, `home page answers 200 (got ${home.status})`)
  check(
    (home.headers.get('content-security-policy') ?? '').includes("default-src 'self'"),
    'Content-Security-Policy is sent',
  )
  check(home.headers.get('x-frame-options') === 'DENY', 'X-Frame-Options: DENY')

  const food = await get('/food/broccoli', 'follow')
  check(food.status === 200, `a food page answers 200 (got ${food.status})`)

  const robots = await (await get('/robots.txt', 'follow')).text()
  check(!/Disallow:\s*\/\s*$/m.test(robots), 'robots.txt lets search engines in')
  check(/Sitemap:\s*https?:\/\//.test(robots), 'robots.txt points to the sitemap')
  const sitemap = await (await get('/sitemap.xml', 'follow')).text()
  const urls = sitemap.match(/<loc>/g)?.length ?? 0
  check(urls > 400, `sitemap lists the pages (${urls})`)
  check(sitemap.includes(`<loc>${web}`), `sitemap uses this address (${web}) — set NEXT_PUBLIC_SITE_URL`)

  const preview = await get('/preview/today')
  check(
    !isRedirect(preview.status) ? preview.status === 404 : true,
    'no test-only preview pages on the website',
  )

  for (const [path, want] of [
    ['/today', '/today'],
    ['/login', '/login'],
    ['/eat?add=broccoli', '/eat?add=broccoli'],
  ] as const) {
    const r = await get(path)
    const to = r.headers.get('location') ?? ''
    check(isRedirect(r.status), `${path} (old app address) redirects (got ${r.status})`)
    if (app) check(to === app + want, `… to ${app + want} (got ${to || 'nothing'}) — set NEXT_PUBLIC_APP_URL`)
  }

  console.log(failures ? `\n✗ ${failures} check(s) failed` : '\n✓ the deployed website looks right')
  process.exit(failures ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
