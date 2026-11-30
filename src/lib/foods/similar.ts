import type { Food } from '@/data/types'
import { variantsOf } from './variants'

/**
 * Up to `k` other foods of the same group ("Hovězí" with other beef cuts), for a "similar foods" row on a food page.
 * The list is ordered so related foods sit together; we take the nearest neighbours on both sides. The food's own
 * other preparations (raw / cooked) are left out — the page already links them.
 */
export function similarFoods(food: Food, all: Food[], k = 6): Food[] {
  const own = new Set([food.id, ...variantsOf(food, all).map((f) => f.id)])
  // the same subgroup; foods without one are grouped with the others without one in their category
  const group = all.filter((f) => f.category === food.category && f.subcategory === food.subcategory)
  const at = group.findIndex((f) => f.id === food.id)
  return group
    .map((f, i) => ({ f, d: Math.abs(i - at) }))
    .filter(({ f }) => !own.has(f.id))
    .sort((a, b) => a.d - b.d)
    .slice(0, k)
    .map(({ f }) => f)
}
