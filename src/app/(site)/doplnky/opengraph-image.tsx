import { OG_SIZE, ogCard } from '@/lib/og'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Doplňky bez marketingu'

/** The section's own link preview (otherwise every section shares the homepage card). */
export default function Image() {
  return ogCard({
    eyebrow: 'Doplňky stravy',
    title: 'Doplňky bez marketingu',
    subtitle: 'Kdy mají smysl, která forma se vstřebá, jaká dávka a kde je horní bezpečný limit.',
  })
}
