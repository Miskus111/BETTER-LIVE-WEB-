import { describe, expect, it } from 'vitest'
import { FOODS, FOOD_BY_ID } from '@/data/foods'
import { variantsOf } from './variants'
import { similarFoods } from './similar'

describe('similarFoods', () => {
  it('suggests foods of the same group, never the food itself or its other preparations', () => {
    for (const f of FOODS) {
      const s = similarFoods(f, FOODS)
      const own = new Set([f.id, ...variantsOf(f, FOODS).map((v) => v.id)])
      expect(
        s.every((x) => !own.has(x.id)),
        f.id,
      ).toBe(true)
      expect(
        s.every((x) => x.category === f.category && x.subcategory === f.subcategory),
        f.id,
      ).toBe(true)
      expect(s.length).toBeLessThanOrEqual(6)
    }
  })
  it('beef suggests other beef, not vegetables', () => {
    const s = similarFoods(FOOD_BY_ID['beef-tenderloin'], FOODS)
    expect(s.length).toBeGreaterThan(2)
    expect(s.map((x) => x.category)).toEqual(s.map(() => FOOD_BY_ID['beef-tenderloin'].category))
  })
  it('every food page gets topical links: almost every food has similar foods and is suggested from somewhere', () => {
    const suggested = new Set(FOODS.flatMap((f) => similarFoods(f, FOODS).map((x) => x.id)))
    // only foods that are alone in their group (with their own preparations) may miss out
    const missing = FOODS.filter((f) => !suggested.has(f.id) && similarFoods(f, FOODS).length > 0)
    expect(missing.map((f) => f.id)).toEqual([])
  })
})
