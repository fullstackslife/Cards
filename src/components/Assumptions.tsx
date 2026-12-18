import type { CostAssumptions, FloorGrade } from '../data/types'
import { FLOOR_GRADE_OPTIONS, floorGradeLabel } from '../lib/calculate'

interface Props {
  costs: CostAssumptions
  onChange: (next: CostAssumptions) => void
}

function Field({
  label,
  value,
  suffix,
  onChange,
  min,
  max,
  step,
  hint,
}: {
  label: string
  value: number
  suffix: string
  onChange: (n: number) => void
  min: number
  max: number
  step: number
  hint?: string
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
        {label}
      </span>
      <div className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-white/60 px-3 py-2">
        <input
          type="number"
          className="w-full bg-transparent text-sm outline-none"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <span className="text-xs text-[var(--muted)]">{suffix}</span>
      </div>
      {hint ? <span className="text-[11px] leading-snug text-[var(--muted)]">{hint}</span> : null}
    </label>
  )
}

export function Assumptions({ costs, onChange }: Props) {
  const set = (patch: Partial<CostAssumptions>) => onChange({ ...costs, ...patch })

  return (
    <section className="rise rise-delay-2 rounded-2xl border border-[var(--line)] bg-white/50 p-5 backdrop-blur-sm">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="display text-2xl text-[var(--slab)]">Today&apos;s costs</h2>
          <p className="mt-1 max-w-xl text-sm text-[var(--muted)]">
            Set values for today, then build the contender list. Investment = raw + grading +
            shipping. Floor = {floorGradeLabel(costs.floorGrade)} comps ≥ investment; play when
            10/Pristine ≥ {costs.minUpsideMultiple}×. Comp value = avg of last 5 sales in 30 days
            (else last sale).
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field
          label="Grading fee"
          value={costs.gradingFee}
          suffix="USD"
          min={0}
          max={200}
          step={1}
          onChange={(gradingFee) => set({ gradingFee })}
          hint="Default $11 (CGC via Fanatics)."
        />
        <Field
          label="Extra shipping"
          value={costs.shipping}
          suffix="USD"
          min={0}
          max={100}
          step={1}
          onChange={(shipping) => set({ shipping })}
          hint="Default $0 — Fanatics often handles the auction path; add postage if you pay it."
        />
        <Field
          label="Auction / marketplace fee"
          value={costs.marketplaceFeePct}
          suffix="%"
          min={0}
          max={30}
          step={0.25}
          onChange={(marketplaceFeePct) => set({ marketplaceFeePct })}
          hint="Default 0% — enter your Fanatics take-rate if known; we don’t invent one."
        />
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
            Floor / compare grade
          </span>
          <div className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-white/60 px-3 py-2">
            <select
              className="w-full bg-transparent text-sm outline-none"
              value={costs.floorGrade}
              onChange={(e) => set({ floorGrade: Number(e.target.value) as FloorGrade })}
            >
              {FLOOR_GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  CGC {g}
                  {g === 9 ? ' (default)' : g < 9 ? ' — vintage / softer floor' : ''}
                </option>
              ))}
            </select>
          </div>
          <span className="text-[11px] leading-snug text-[var(--muted)]">
            Break-even vs this grade. Lower for vintage when a 9 floor is too strict — paste that
            grade&apos;s sold comps in the floor slot.
          </span>
        </label>
        <Field
          label="Min upside multiple"
          value={costs.minUpsideMultiple}
          suffix="× inv."
          min={1}
          max={10}
          step={0.25}
          onChange={(minUpsideMultiple) => set({ minUpsideMultiple })}
          hint="CGC 10 / Pristine comp value ÷ investment (default 2×)."
        />
        <Field
          label="Min graded sales"
          value={costs.minGradedSales}
          suffix="comps"
          min={1}
          max={20}
          step={1}
          onChange={(minGradedSales) => set({ minGradedSales })}
          hint="Minimum 10/Pristine comps on file to flag a play (paste or feed)."
        />
      </div>
    </section>
  )
}
