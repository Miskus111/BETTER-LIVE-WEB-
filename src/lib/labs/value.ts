/** A lab value edited in the review table: '' or anything that is not a plain number → NaN (never 0). */
export function parseLabValue(raw: string): number {
  const s = raw.trim().replace(/\s+/g, '').replace(',', '.')
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN
}
