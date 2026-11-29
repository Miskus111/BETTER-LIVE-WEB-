/**
 * A myth statement as an FAQ question for search engines: "Probiotika pomůžou každému." →
 * "Je pravda, že probiotika pomůžou každému?". Abbreviations (B12, CBD) and quoted openings keep their case.
 */
export function mythQuestion(myth: string): string {
  const s = myth.trim().replace(/[.!…]+$/, '')
  const open = s.startsWith('„') ? 1 : 0
  const first = s[open] ?? ''
  const next = s[open + 1] ?? ''
  const keep = /[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ0-9]/.test(next)
  const body = keep ? s : s.slice(0, open) + first.toLowerCase() + s.slice(open + 1)
  return `Je pravda, že ${body}?`
}
