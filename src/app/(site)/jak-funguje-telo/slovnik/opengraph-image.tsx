import { OG_SIZE, ogCard } from '@/lib/og'
import { GLOSSARY } from '@/data/glossary'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Slovník pojmů'

/** The page's own link preview (otherwise it shares the homepage card). */
export default function Image() {
  return ogCard({
    eyebrow: 'Slovník',
    title: 'Slovník pojmů',
    subtitle: `${GLOSSARY.length} pojmů o těle, výživě a vědě — srozumitelně a s odkazy na průvodce.`,
  })
}
