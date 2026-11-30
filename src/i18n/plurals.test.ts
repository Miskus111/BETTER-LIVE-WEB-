import { createTranslator } from 'next-intl'
import { describe, expect, it } from 'vitest'
import cs from '../../messages/cs.json'
import en from '../../messages/en.json'

const tc = createTranslator({ locale: 'cs', messages: cs })
const te = createTranslator({ locale: 'en', messages: en })

describe('Czech plurals follow the number', () => {
  it('lab values out of range', () => {
    expect(tc('today.tipLabs', { n: 1 })).toMatch(/^Máte 1 laboratorní hodnotu /)
    expect(tc('today.tipLabs', { n: 3 })).toMatch(/^Máte 3 laboratorní hodnoty /)
    expect(tc('today.tipLabs', { n: 5 })).toMatch(/^Máte 5 laboratorních hodnot /)
    expect(te('today.tipLabs', { n: 1 })).toMatch(/^1 of your lab values is /)
  })
  it('streak days and logged days', () => {
    expect(tc('looks.streak', { n: 1 })).toBe('série 1 den')
    expect(tc('looks.streak', { n: 2 })).toBe('série 2 dny')
    expect(tc('looks.streak', { n: 7 })).toBe('série 7 dní')
  })
})
