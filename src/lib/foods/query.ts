import { NUTRIENTS } from '@/data/nutrients'
import type { Food, NutrientId } from '@/data/types'
import { fixTypos, norm, stemSet, stems, wordVocabulary } from '@/lib/guide-search'
import { foodAliases } from './aliases'
import { foodScore } from './rank'
import { amountOf, isSource, notRecommendedReason, pinchSized } from '@/lib/nutrition'

/** Sortable measures: energy, macros and every nutrient with an amount per 100 g. */
export type Measure = 'kcal' | 'protein' | 'fat' | 'carbs' | 'fiber' | NutrientId

export const MEASURES: { id: Measure; label: string; unit: string }[] = [
  { id: 'kcal', label: 'Energie', unit: 'kcal' },
  { id: 'protein', label: 'Bílkoviny', unit: 'g' },
  { id: 'fat', label: 'Tuky', unit: 'g' },
  { id: 'carbs', label: 'Sacharidy', unit: 'g' },
  { id: 'fiber', label: 'Vláknina', unit: 'g' },
  ...(Object.values(NUTRIENTS)
    .filter((n) => !n.qualitative && !['protein', 'fiber'].includes(n.id))
    .map((n) => ({ id: n.id, label: n.name, unit: n.unit })) as {
    id: Measure
    label: string
    unit: string
  }[]),
]

/** Value per 100 g, or undefined when the dataset has no value ("no data"). */
export function measureOf(food: Food, m: Measure): number | undefined {
  if (m === 'kcal') return food.kcal
  if (m === 'fat') return food.macros.fat
  if (m === 'carbs') return food.macros.carbs
  return amountOf(food, m)
}

export const perPortion = (food: Food, v: number) => (v * food.portion.grams) / 100

export const ALLERGEN_CS: Record<string, string> = {
  gluten: 'lepek',
  crustaceans: 'korýši',
  eggs: 'vejce',
  fish: 'ryby',
  peanuts: 'arašídy',
  soy: 'sója',
  milk: 'mléko',
  nuts: 'skořápkové plody',
  celery: 'celer',
  mustard: 'hořčice',
  sesame: 'sezam',
  sulphites: 'oxid siřičitý a siřičitany',
  lupin: 'vlčí bob',
  molluscs: 'měkkýši',
}

export interface FoodQuery {
  q: string
  category: string
  state: string
  diet: '' | 'vegan' | 'vegetarian' | 'glutenFree'
  without: string
  highIn: '' | NutrientId
  sort: '' | Measure
  per: '100g' | 'portion'
}

export const EMPTY_QUERY: FoodQuery = {
  q: '',
  category: '',
  state: '',
  diet: '',
  without: '',
  highIn: '',
  sort: '',
  per: '100g',
}

let foodWords: Map<string, string> | undefined

/** A typo fix for a food search with no results ("jogrt" → jogurt); undefined when nothing could be fixed. */
export function foodTypoFix(foods: Food[], q: string): string | undefined {
  foodWords ??= wordVocabulary(foods.map((f) => `${f.name} ${f.nameEn} ${f.category} ${foodAliases(f)}`))
  return fixTypos(q, foodWords, (w) => foods.some((f) => matchesText(f, w)))
}

const hayCache = new WeakMap<Food, { hay: string; stems?: Set<string> }>()

/** Diacritics-insensitive search over Czech + English names, category and basis; a word that is not in the
 * text still matches by its stem ("jablka" → Jablko, "knedlíky" → knedlík). */
export function matchesText(food: Food, q: string) {
  const words = norm(q).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  let c = hayCache.get(food)
  if (!c) {
    c = {
      hay: norm(
        `${food.name} ${food.nameEn} ${food.category} ${food.subcategory ?? ''} ${food.basis} ${foodAliases(food)}`,
      ),
    }
    hayCache.set(food, c)
  }
  const entry = c
  return words.every(
    (w) => entry.hay.includes(w) || stems(w).some((x) => (entry.stems ??= stemSet(entry.hay)).has(x)),
  )
}

export function queryFoods(foods: Food[], q: FoodQuery): Food[] {
  const out = foods.filter(
    (f) =>
      matchesText(f, q.q) &&
      (!q.category || f.category === q.category) &&
      (!q.state || f.state === q.state) &&
      (!q.diet || f.diet[q.diet]) &&
      (!q.without || !f.allergens.includes(q.without)) &&
      (!q.highIn || isSource(f, q.highIn)),
  )
  // default order: with a search, foods named like it first ("pórek" → leek, not pork via its English name);
  // then curated everyday foods, then the dataset order (by category)
  if (!q.sort)
    return [...out].sort(
      (a, b) =>
        (q.q ? foodScore(b, q.q) - foodScore(a, q.q) : 0) || Number(!!b.featured) - Number(!!a.featured),
    )
  const sort = q.sort
  const val = (f: Food) => {
    const v = measureOf(f, sort)
    if (v === undefined) return -1 // "no data" sorts last
    return q.per === 'portion' ? perPortion(f, v) : v
  }
  // still listed, but after real foods: spices per 100 g (eaten by the pinch) and foods we never
  // recommend as a source (an energy drink shouldn't top a vitamin B6 sort)
  const last = (f: Food) => Number((q.per !== 'portion' && pinchSized(f)) || !!notRecommendedReason(f))
  return [...out].sort((a, b) => last(a) - last(b) || val(b) - val(a))
}

/** "porce 125 g" already states the weight; "1 vejce L" needs it added. */
export const portionText = (p: { label: string; grams: number }) =>
  /\d\s*(g|ml|l)(?!\p{L})/u.test(p.label) ? p.label : `${p.label} (${p.grams.toLocaleString('cs-CZ')} g)`

const QUERY_KEYS: (keyof FoodQuery)[] = ['q', 'category', 'state', 'diet', 'without', 'highIn', 'sort', 'per']

/** Filters as URL parameters (only what differs from the defaults), so a search can be shared. */
export function queryToParams(q: FoodQuery): URLSearchParams {
  const sp = new URLSearchParams()
  for (const k of QUERY_KEYS) if (q[k] && q[k] !== EMPTY_QUERY[k]) sp.set(k, String(q[k]))
  return sp
}

/** Filters from URL parameters; anything unknown or malformed falls back to the default. */
export function queryFromParams(sp: URLSearchParams): FoodQuery {
  const pick = <T extends string>(k: string, ok: (v: string) => boolean, fallback: T) => {
    const v = sp.get(k)
    return (v !== null && ok(v) ? v : fallback) as T
  }
  const word = (v: string) => /^[a-zA-Z_-]{1,24}$/.test(v)
  return {
    q: (sp.get('q') ?? '').slice(0, 60),
    category: pick('category', (v) => v.length <= 40, ''),
    state: pick('state', word, ''),
    diet: pick('diet', (v) => ['vegan', 'vegetarian', 'glutenFree'].includes(v), ''),
    without: pick('without', word, ''),
    highIn: pick('highIn', (v) => v in NUTRIENTS, ''),
    sort: pick('sort', (v) => MEASURES.some((m) => m.id === v), ''),
    per: pick('per', (v) => v === 'portion', '100g'),
  }
}
