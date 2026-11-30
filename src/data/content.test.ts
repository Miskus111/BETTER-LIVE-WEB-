import { describe, expect, it } from 'vitest'
import { COMPOUNDS } from './compounds'
import { BODY_GUIDES } from './body-guides'
import { SUPPLEMENT_SLUGS } from './supplements'
import { ORGANS } from './organs'
import { FOODS } from './foods'

const internal = new Set<string>([
  '/login?mode=signup',
  '/looksmaxing',
  '/doplnky',
  '/science',
  ...COMPOUNDS.map((c) => `/doplnky/${c.slug}`),
  ...Object.values(SUPPLEMENT_SLUGS).map((s) => `/doplnky/${s}`),
  ...BODY_GUIDES.map((g) => `/jak-funguje-telo/${g.slug}`),
  ...ORGANS.map((o) => `/organ/${o.id}`),
  ...FOODS.map((f) => `/food/${f.id}`),
])

describe('educational content', () => {
  it('every compound has effects with evidence, safety notes and https sources', () => {
    for (const c of COMPOUNDS) {
      expect(c.effects.length, c.slug).toBeGreaterThan(0)
      expect(c.caution.length, c.slug).toBeGreaterThan(0)
      expect(c.sources.length, c.slug).toBeGreaterThan(0)
      for (const s of c.sources) expect(s.url, c.slug).toMatch(/^https:\/\//)
    }
  })
  it('slugs are unique and never clash with nutrient guide slugs', () => {
    const all = [...COMPOUNDS.map((c) => c.slug), ...Object.values(SUPPLEMENT_SLUGS)]
    expect(new Set(all).size).toBe(all.length)
  })
  it('every body guide is linked from at least one other guide (no guide reachable only from the list)', () => {
    const linked = new Set(
      BODY_GUIDES.flatMap((g) =>
        g.related
          .map((r) => r.href)
          .filter((h) => h.startsWith('/jak-funguje-telo/') && h !== `/jak-funguje-telo/${g.slug}`),
      ),
    )
    expect(BODY_GUIDES.filter((g) => !linked.has(`/jak-funguje-telo/${g.slug}`)).map((g) => g.slug)).toEqual(
      [],
    )
  })
  it('a guide shows at most five related links', () => {
    expect(BODY_GUIDES.filter((g) => g.related.length > 5).map((g) => g.slug)).toEqual([])
  })
  it('every body guide is complete and links only to pages that exist', () => {
    for (const g of BODY_GUIDES) {
      expect(g.tldr.length, g.slug).toBeGreaterThanOrEqual(2)
      expect(g.helps.length, g.slug).toBeGreaterThan(0)
      expect(g.myths.length, g.slug).toBeGreaterThan(0)
      expect(g.sources.length, g.slug).toBeGreaterThan(0)
      for (const r of g.related) expect(internal.has(r.href), `${g.slug} → ${r.href}`).toBe(true)
    }
  })
})
