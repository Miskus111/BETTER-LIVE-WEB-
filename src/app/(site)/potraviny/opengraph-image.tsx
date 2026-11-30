import { OG_SIZE, ogCard } from '@/lib/og'
import { FOODS } from '@/data/foods'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Co je v jídle'

/** The section's own link preview (otherwise every section shares the homepage card). */
export default function Image() {
  return ogCard({
    eyebrow: 'Potraviny',
    title: 'Co je v jídle',
    subtitle: `${FOODS.length} potravin z dat USDA: makroživiny, vitamíny a minerály v % referenční hodnoty EU.`,
  })
}
