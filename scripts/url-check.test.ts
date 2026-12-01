import { describe, expect, it } from 'vitest'
import { verdict } from './url-check'

describe('verdict', () => {
  it('a page that answers or redirects is fine', () => {
    expect(verdict(200)).toBe('ok')
    expect(verdict(202)).toBe('ok')
    expect(verdict(301)).toBe('ok')
  })

  it('a shop that refuses GitHub robots is a warning, not a dead link (the weekly check failed on 403 from brainmarket.cz)', () => {
    for (const s of [401, 403, 429, 503]) expect(verdict(s)).toBe('refused')
    expect(verdict(0, 'ETIMEDOUT')).toBe('refused')
  })

  it('a removed page or a vanished domain fails the check', () => {
    expect(verdict(404)).toBe('gone')
    expect(verdict(410)).toBe('gone')
    expect(verdict(0, 'ENOTFOUND')).toBe('gone')
  })
})
