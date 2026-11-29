import { describe, expect, it } from 'vitest'
import { BODY_GUIDES } from '@/data/body-guides'
import { mythQuestion } from './myth-question'

describe('mythQuestion', () => {
  it('turns a statement into a question', () => {
    expect(mythQuestion('Probiotika pomůžou každému.')).toBe('Je pravda, že probiotika pomůžou každému?')
  })
  it('keeps abbreviations and quoted openings', () => {
    expect(mythQuestion('B12 se dá získat z řas.')).toBe('Je pravda, že B12 se dá získat z řas?')
    expect(mythQuestion('CBD je totéž co tráva.')).toBe('Je pravda, že CBD je totéž co tráva?')
    expect(mythQuestion('„Light“ znamená zdravé.')).toBe('Je pravda, že „light“ znamená zdravé?')
  })
  it('every myth on the site becomes one clean question', () => {
    for (const g of BODY_GUIDES)
      for (const m of g.myths) expect(mythQuestion(m.myth), g.slug).toMatch(/^Je pravda, že [^?]+\?$/)
  })
})
