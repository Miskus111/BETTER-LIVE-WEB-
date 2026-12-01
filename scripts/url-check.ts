/**
 * Reachability check for outside links (shops, sources). Many sites refuse automated requests from data-centre
 * addresses (GitHub runners) with 401/403/429 while the page works for people, so a refusal is only a warning:
 * the check fails on links that are gone (404/410, unknown domain), not on links a site won't show to a robot.
 */
export type Verdict = 'ok' | 'refused' | 'gone'

export interface UrlResult {
  url: string
  status: number
  final: string
  verdict: Verdict
}

const REFUSED = new Set([401, 403, 405, 406, 429, 451, 999])

/** `status` 0 means no HTTP answer; `error` is then the network error code (ENOTFOUND, ETIMEDOUT…). */
export function verdict(status: number, error?: string): Verdict {
  if (status >= 200 && status < 400) return 'ok'
  if (status === 404 || status === 410) return 'gone'
  if (status === 0) return error === 'ENOTFOUND' ? 'gone' : 'refused'
  if (REFUSED.has(status) || status >= 500) return 'refused' // 5xx: the site is down now, maybe not for good
  return 'gone'
}

async function checkUrl(url: string): Promise<UrlResult> {
  try {
    const r = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(25_000),
      headers: {
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130 Safari/537.36',
        accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
      },
    })
    void r.body?.cancel()
    return { url, status: r.status, final: r.url, verdict: verdict(r.status) }
  } catch (e) {
    const cause = (e as { cause?: { code?: string } }).cause
    const code = cause?.code ?? (e as Error).name
    return { url, status: 0, final: code, verdict: verdict(0, cause?.code) }
  }
}

export async function checkUrls(urls: string[], concurrency = 8): Promise<UrlResult[]> {
  const out: UrlResult[] = []
  const queue = [...new Set(urls)]
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let u = queue.shift(); u; u = queue.shift()) out.push(await checkUrl(u))
    }),
  )
  return out.sort((a, b) => a.url.localeCompare(b.url))
}

/** Prints every result; returns how many links are gone (refused ones are listed as warnings). */
export function report(results: UrlResult[], verbose = true): number {
  const mark = { ok: '✓', refused: '!', gone: '✗' }
  for (const r of results)
    if (verbose || r.verdict !== 'ok')
      console.log(
        `${mark[r.verdict]} ${r.status || r.final} ${r.url}${r.status && r.final !== r.url ? ` → ${r.final}` : ''}`,
      )
  const refused = results.filter((r) => r.verdict === 'refused').length
  if (refused)
    console.warn(
      `\n! ${refused} odkazů server odmítl ukázat robotovi (401/403/429/5xx) — nejsou chyba, ověřte ručně, pokud se to opakuje`,
    )
  return results.filter((r) => r.verdict === 'gone').length
}
