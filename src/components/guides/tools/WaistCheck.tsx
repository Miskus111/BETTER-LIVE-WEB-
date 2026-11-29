'use client'

import { useState } from 'react'
import { cx } from '@/lib/format'
import { waistCategory, waistLimit, waistToHeight, type WaistCategory } from '@/lib/tools/waist-height'

export const INFO: Record<WaistCategory, { title: string; text: string; cls: string }> = {
  low: {
    title: 'Pod 0,4',
    text: 'Pas je hodně štíhlý vzhledem k výšce. Pokud je to i nízká váha (BMI pod 18,5) nebo nechtěné hubnutí, poraďte se s lékařem.',
    cls: 'border-[#9fb6ff]/40 bg-[#9fb6ff]/[0.06]',
  },
  healthy: {
    title: 'Bez zvýšeného rizika',
    text: 'Pas je pod polovinou výšky. Tuk kolem orgánů nejspíš nezvyšuje riziko cukrovky ani nemocí srdce.',
    cls: 'border-bio/40 bg-bio/[0.05]',
  },
  increased: {
    title: 'Zvýšené riziko',
    text: 'Pas je víc než polovina výšky: přibývá tuku kolem orgánů, který zvyšuje riziko cukrovky 2. typu a nemocí srdce. Pomůže pohyb, spánek a mírný kalorický deficit — pas reaguje často dřív než váha.',
    cls: 'border-warn/40 bg-warn/[0.05]',
  },
  high: {
    title: 'Vysoké riziko',
    text: 'Od 0,6 výš je riziko cukrovky a nemocí srdce výrazně vyšší. Stojí za to probrat to s praktickým lékařem — změří tlak, cukr a tuky v krvi a pomůže s plánem.',
    cls: 'border-[#ff9b9b]/40 bg-[#ff9b9b]/[0.05]',
  },
}

const cz = (n: number) => n.toLocaleString('cs-CZ')

export function WaistCheck() {
  const [waist, setWaist] = useState(84)
  const [height, setHeight] = useState(175)
  const ratio = waistToHeight(waist, height)
  const cat = ratio === null ? null : waistCategory(ratio)
  // scale 0.35–0.75 → 0–100 %
  const marker = ratio === null ? 0 : Math.min(100, Math.max(0, ((ratio - 0.35) / 0.4) * 100))

  return (
    <div className="card p-5" data-testid="waist-check">
      <h3 className="text-[18px] font-medium">Je váš pas pod polovinou výšky?</h3>
      <p className="text-muted mt-1 text-[14.5px]">
        Pas změřte v půlce mezi spodním žebrem a horní hranou pánve, po klidném výdechu.
      </p>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-[14px]">
          <span className="text-muted block text-[13px]">Pas (cm)</span>
          <input
            type="number"
            inputMode="decimal"
            value={waist}
            onChange={(e) => setWaist(Number(e.target.value))}
            className="field mt-1 !w-[110px] !py-2 font-mono text-[18px]"
            aria-label="Obvod pasu v centimetrech"
            data-testid="waist-cm"
          />
        </label>
        <label className="text-[14px]">
          <span className="text-muted block text-[13px]">Výška (cm)</span>
          <input
            type="number"
            inputMode="numeric"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            className="field mt-1 !w-[110px] !py-2 font-mono text-[18px]"
            aria-label="Výška v centimetrech"
            data-testid="height-cm"
          />
        </label>
        {ratio !== null && (
          <p className="pb-2 font-mono text-[22px]" data-testid="waist-ratio">
            {cz(ratio)}
          </p>
        )}
      </div>

      <div className="mt-5" aria-hidden>
        <div className="relative h-2.5 rounded-full bg-[linear-gradient(90deg,#9fb6ff_0%,#9fb6ff_12.5%,#4ade80_12.5%,#4ade80_37.5%,#f5c46a_37.5%,#f5c46a_62.5%,#ff9b9b_62.5%)] opacity-70">
          {ratio !== null && (
            <span
              className="bg-fg absolute -top-1 h-4.5 w-1 -translate-x-1/2 rounded-full transition-all"
              style={{ left: `${marker}%` }}
            />
          )}
        </div>
        <div className="text-subtle relative mt-1 h-4 font-mono text-[11px]">
          {[
            [12.5, '0,4'],
            [37.5, '0,5'],
            [62.5, '0,6'],
          ].map(([pos, l]) => (
            <span key={l} className="absolute -translate-x-1/2" style={{ left: `${pos}%` }}>
              {l}
            </span>
          ))}
        </div>
      </div>

      {cat ? (
        <div
          className={cx('mt-4 rounded-xl border p-4', INFO[cat].cls)}
          data-testid="waist-result"
          aria-live="polite"
        >
          <p className="text-[16px] font-medium">{INFO[cat].title}</p>
          <p className="text-muted mt-1 text-[14.5px]">{INFO[cat].text}</p>
          <p className="text-muted mt-2 text-[14px]" data-testid="waist-limit">
            Pro výšku {cz(height)} cm je hranice pas do {cz(waistLimit(height))} cm.
          </p>
        </div>
      ) : (
        <p className="text-muted mt-4 text-[14px]">Zadejte prosím pas 40–200 cm a výšku 120–230 cm.</p>
      )}

      <p className="text-subtle mt-3 text-[12.5px] leading-relaxed">
        Podle britského NICE (NG246, 2025) pro dospělé s BMI pod 35 — obě pohlaví, všechna etnika, i s velkou
        svalovou hmotou; v těhotenství nepoužívejte. Poměr pasu k výšce zachytí tuk kolem orgánů lépe než
        samotné BMI. Orientační, ne diagnóza.
      </p>
    </div>
  )
}
