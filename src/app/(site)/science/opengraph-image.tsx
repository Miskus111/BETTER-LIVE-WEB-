import { OG_SIZE, ogCard } from '@/lib/og'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Věda a metodika'

/** The page's own link preview (otherwise it shares the homepage card). */
export default function Image() {
  return ogCard({
    eyebrow: 'Metodika',
    title: 'Věda a metodika',
    subtitle: 'Úrovně důkazů, referenční hodnoty EU a kdy je potravina pro orgán opravdu relevantní.',
  })
}
