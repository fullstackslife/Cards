import type { CostAssumptions } from '../data/types'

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
}: {
  label: string
  value: number
  suffix: string
  onChange: (n: number) => void
  min: number
  max: number
  step: number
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
    </label>
  )
}

export function Assumptions({ costs, onChange }: Props) {
  const set = (patch: Partial<CostAssumptions>) => onChange({ ...costs, ...patch })

  return (
    <section className="rise rise-delay-2 rounded-2xl border border-[var(--line)] bg-white/50 p-5 backdrop-blur-sm">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="display text-2xl text-[var(--slab)]">Cost assumptions</h2>
          <p className="mt-1 max-w-md text-sm text-[var(--muted)]">
            Edge = graded net proceeds − (raw + grading + shipping). Tune to your real CGC tier
            and selling fees.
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
        />
        <Field
          label="Ship round-trip"
          value={costs.shipping}
          suffix="USD"
          min={0}
          max={100}
          step={1}
          onChange={(shipping) => set({ shipping })}
        />
        <Field
          label="Marketplace fee"
          value={costs.marketplaceFeePct}
          suffix="%"
          min={0}
          max={30}
          step={0.25}
          onChange={(marketplaceFeePct) => set({ marketplaceFeePct })}
        />
        <Field
          label="Min edge"
          value={costs.minEdge}
          suffix="USD"
          min={0}
          max={500}
          step={5}
          onChange={(minEdge) => set({ minEdge })}
        />
        <Field
          label="Min ROI"
          value={costs.minRoiPct}
          suffix="%"
          min={0}
          max={200}
          step={5}
          onChange={(minRoiPct) => set({ minRoiPct })}
        />
        <Field
          label="Min graded sales"
          value={costs.minGradedSales}
          suffix="comps"
          min={1}
          max={20}
          step={1}
          onChange={(minGradedSales) => set({ minGradedSales })}
        />
      </div>
    </section>
  )
}
