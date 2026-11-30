import { describe, expect, it } from 'vitest'
import { search, SEARCH_INDEX } from './search'
import { thresholdOf } from './nutrition'
import { searchGuides } from './guide-search'
import { BODY_GUIDES } from '@/data/body-guides'

describe('site search', () => {
  it('finds calculators and glossary terms', () => {
    expect(search('krevní tlak').some((r) => r.kind === 'Kalkulačka')).toBe(true)
    expect(search('adenosin').some((r) => r.kind === 'Pojem')).toBe(true)
  })
  it('finds the waist calculator and the myths quiz by everyday words', () => {
    for (const q of ['pas', 'obvod pasu', 'pas k výšce']) expect(search(q)[0]?.id, q).toBe('tool-bmi-a-pas')
    expect(search('mýty')[0]?.id).toBe('kviz')
  })
  it('finds everything by its own name: each page, food, supplement, term and calculator is in the top five', () => {
    const missed = SEARCH_INDEX.filter(
      (item) => !search(item.title, 5).some((r) => r.id === item.id && r.kind === item.kind),
    )
    expect(missed.map((i) => `${i.kind}: ${i.title}`)).toEqual([])
  })
  it('ignores one-letter words in guide search', () => {
    const withD = searchGuides(BODY_GUIDES, 'kofein d')
    expect(withD[0]?.slug).toBe(searchGuides(BODY_GUIDES, 'kofein')[0]?.slug)
  })
})

describe('EU "source of" thresholds', () => {
  it('drinks use half the solid threshold (7.5 % per 100 ml)', () => {
    const solid = thresholdOf('calcium')!
    expect(thresholdOf('calcium', true)).toBeCloseTo(solid / 2)
  })
})

describe('search finds the main pages', () => {
  it('foods, calculators, pricing and how we recommend', async () => {
    const { search } = await import('./search')
    const top = (q: string) =>
      search(q)
        .slice(0, 3)
        .map((r) => r.href)
    expect(top('potraviny')).toContain('/potraviny')
    expect(top('kalkulacka')).toContain('/nastroje')
    expect(top('cenik')).toContain('/pricing')
    expect(top('affiliate')).toContain('/jak-doporucujeme')
  })
})

describe('search tolerates Czech word endings', () => {
  const top = (q: string) =>
    search(q)
      .slice(0, 3)
      .map((r) => r.title)
  it('finds a food by another form of its name', () => {
    expect(top('palačinka').some((t) => t.startsWith('Palačinky'))).toBe(true)
    expect(top('knedlíky')).toContain('Houskový knedlík')
    expect(top('řízky').some((t) => t.includes('řízek'))).toBe(true)
    expect(top('jablka')[0]).toBe('Jablko')
    expect(top('mléka').some((t) => t.startsWith('Mléko'))).toBe(true)
  })
  it('keeps exact matches first and short words exact', async () => {
    const { stems } = await import('./guide-search')
    expect(top('jablko')[0]).toBe('Jablko')
    expect(stems('rizek')).toEqual(['rizek', 'rizk'])
    expect(stems('caj')).toEqual([])
  })
})

describe('typo fix for queries with no results', () => {
  it('replaces an unknown word by the closest title word', async () => {
    const { correctQuery } = await import('./search')
    const { editDistance } = await import('./guide-search')
    expect(correctQuery('brokolce')).toBe('brokolice')
    expect(correctQuery('kofien')).toBe('kofein')
    expect(correctQuery('vitamn d')).toBe('vitamín d')
    expect(editDistance('kofien', 'kofein', 2)).toBe(1)
  })
  it('leaves known words, short words and nonsense alone', async () => {
    const { correctQuery } = await import('./search')
    expect(correctQuery('spánek')).toBeUndefined()
    expect(correctQuery('xyzqw')).toBeUndefined()
    expect(correctQuery('čj')).toBeUndefined()
  })
})
