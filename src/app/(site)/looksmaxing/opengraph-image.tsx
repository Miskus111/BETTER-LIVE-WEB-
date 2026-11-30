import { OG_SIZE, ogCard } from '@/lib/og'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Looksmaxing bez mýtů'

/** The section's own link preview (otherwise every section shares the homepage card). */
export default function Image() {
  return ogCard({
    eyebrow: 'Looksmaxing',
    title: 'Looksmaxing bez mýtů',
    subtitle: 'Co na vzhled opravdu funguje — spánek, kůže, držení těla, síla — a co je jen trend.',
  })
}
