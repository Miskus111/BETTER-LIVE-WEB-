import { OG_SIZE, ogCard } from '@/lib/og'
import { BODY_GUIDES } from '@/data/body-guides'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Průvodci tělem'

/** The section's own link preview (otherwise every section shares the homepage card). */
export default function Image() {
  return ogCard({
    eyebrow: 'Jak funguje tělo',
    title: 'Průvodci tělem',
    subtitle: `${BODY_GUIDES.length} průvodců: spánek, stres, svaly, střeva, srdce — srozumitelně a se zdroji.`,
  })
}
