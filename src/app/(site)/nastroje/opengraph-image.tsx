import { OG_SIZE, ogCard } from '@/lib/og'
import { TOOLS } from '@/data/tools'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Spočítejte si to na sobě'

/** The section's own link preview (otherwise every section shares the homepage card). */
export default function Image() {
  return ogCard({
    eyebrow: 'Kalkulačky',
    title: 'Spočítejte si to na sobě',
    subtitle: `${TOOLS.length} kalkulaček podle WHO, EFSA a lékařských doporučení — kofein, tlak, bílkoviny, voda, hlasitost, pas.`,
  })
}
