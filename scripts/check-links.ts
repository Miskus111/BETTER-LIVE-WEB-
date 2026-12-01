/** Ověří, že žádný odkaz na obchod nezmizel (404/410, neexistující doména). `npm run check:links` (vyžaduje internet). */
import { ALL_SHOP_LINKS } from '../src/data/retailers'
import { checkUrls, report } from './url-check'

async function main() {
  const res = await checkUrls(ALL_SHOP_LINKS.map((l) => l.url))
  const gone = report(res)
  if (gone) {
    console.error(`\n✗ ${gone} nefunkčních odkazů`)
    process.exit(1)
  }
  console.log(`\n✓ všech ${res.length} odkazů existuje`)
}
void main()
