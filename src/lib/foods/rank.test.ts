import { describe, expect, it } from 'vitest'
import { FOODS } from '@/data/foods'
import { EMPTY_QUERY, matchesText, queryFoods } from './query'
import { foodScore } from './rank'

/** the diary's order (without profile conflicts): best name match first, dry staples after ready-to-eat */
const top = (q: string) =>
  FOODS.filter((f) => matchesText(f, q))
    .sort(
      (a, b) => foodScore(b, q) - foodScore(a, q) || Number(a.state === 'dry') - Number(b.state === 'dry'),
    )
    .slice(0, 8)

describe('food guide search order', () => {
  it('ranks by the name when no other sort is chosen', () => {
    const r = (q: string) => queryFoods(FOODS, { ...EMPTY_QUERY, q })
    expect(r('pórek')[0].name).toMatch(/^Pórek/)
    expect(r('mléko')[0].name).toMatch(/^Mléko/)
    expect(r('sýr')[0].name).toMatch(/sýr/i)
  })
})

describe('diary food ranking', () => {
  it('foods named like the query come before ones that only share a group or preparation', () => {
    // "mléko" also matches eggs (group "Mléko, sýry a vejce"); "sýr" matched raw beef ("syrové")
    expect(top('mléko')[0].name).toMatch(/^Mléko/)
    expect(top('sýr').every((f) => /sýr/i.test(f.name))).toBe(true)
  })
  it('a whole word beats the start of a longer word', () => {
    expect(top('sýr')[0].name).not.toMatch(/Syrovátkový/)
  })
  it('every food is in the first eight results for its own name', () => {
    expect(FOODS.filter((f) => !top(f.name).some((x) => x.id === f.id)).map((f) => f.name)).toEqual([])
  })
})
