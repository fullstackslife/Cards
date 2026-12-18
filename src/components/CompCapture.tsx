import { useState } from 'react'
import type { CardPlay, CompOverride, FloorGrade, GradeOverride, GradeSale } from '../data/types'
import { floorGradeLabel } from '../lib/calculate'
import { ebaySoldLinksForCard } from '../lib/ebaySearch'

interface Props {
  card: CardPlay
  override?: CompOverride
  onSave: (patch: CompOverride) => void
  onClear: () => void
  /** Compact inline in table vs expanded panel */
  compact?: boolean
  /** Break-even grade for floor slot / eBay links (default 9). */
  floorGrade?: FloorGrade
}

function parsePrice(raw: string): number | undefined {
  const cleaned = raw.replace(/[$,\s]/g, '')
  if (!cleaned) return undefined
  const n = Number(cleaned)
  if (!Number.isFinite(n) || n <= 0) return undefined
  return n
}

/** Parse multi-line paste: "42", "45 2026-03-10", "$38 · 3/10/2026" */
function parseSalesPaste(raw: string): GradeSale[] {
  const lines = raw
    .split(/[\n;]+/)
    .map((l) => l.trim())
    .filter(Boolean)
  const out: GradeSale[] = []
  for (const line of lines) {
    const priceMatch = line.match(/\$?\s*([\d]+(?:\.\d+)?)/)
    if (!priceMatch) continue
    const price = Number(priceMatch[1])
    if (!Number.isFinite(price) || price <= 0) continue
    const dateMatch = line.match(/(\d{4}-\d{2}-\d{2})|(\d{1,2}\/\d{1,2}\/\d{2,4})/)
    let soldAt: string | undefined
    if (dateMatch?.[1]) {
      soldAt = dateMatch[1]
    } else if (dateMatch?.[2]) {
      const parts = dateMatch[2].split('/').map(Number)
      const [a, b, c] = parts
      if (a && b && c) {
        const year = c < 100 ? 2000 + c : c
        soldAt = `${year}-${String(a).padStart(2, '0')}-${String(b).padStart(2, '0')}`
      }
    }
    out.push({ price, soldAt })
  }
  return out.slice(0, 5)
}

function salesToOverride(sales: GradeSale[]): GradeOverride | undefined {
  const clean = sales.filter((s) => Number.isFinite(s.price) && s.price > 0)
  if (clean.length === 0) return undefined
  const sorted = [...clean].sort((a, b) => (b.soldAt ?? '').localeCompare(a.soldAt ?? ''))
  const newest = sorted[0]!
  return {
    price: newest.price,
    soldAt: newest.soldAt,
    sales: clean.length > 1 ? clean : undefined,
  }
}

function initialSales(g: GradeOverride | undefined): GradeSale[] {
  if (!g) return [{ price: 0, soldAt: '' }]
  if (g.sales?.length) {
    return g.sales.map((s) => ({ price: s.price, soldAt: s.soldAt ?? '' }))
  }
  return [{ price: g.price, soldAt: g.soldAt ?? '' }]
}

function GradeFields({
  label,
  ebayUrl,
  initial,
  onChange,
}: {
  label: string
  ebayUrl: string
  initial: GradeOverride | undefined
  onChange: (next: GradeOverride | undefined) => void
}) {
  const [sales, setSales] = useState<GradeSale[]>(() => initialSales(initial))
  const [bulk, setBulk] = useState('')

  const commit = (next: GradeSale[]) => {
    setSales(next)
    onChange(salesToOverride(next))
  }

  const updateRow = (index: number, patch: Partial<GradeSale>) => {
    const next = sales.map((s, i) => (i === index ? { ...s, ...patch } : s))
    commit(next)
  }

  const addRow = () => {
    if (sales.length >= 5) return
    commit([...sales, { price: 0, soldAt: '' }])
  }

  const removeRow = (index: number) => {
    const next = sales.filter((_, i) => i !== index)
    commit(next.length ? next : [{ price: 0, soldAt: '' }])
  }

  const applyBulk = () => {
    const parsed = parseSalesPaste(bulk)
    if (!parsed.length) return
    commit(parsed)
    setBulk('')
  }

  return (
    <div className="rounded-lg border border-[var(--line)] bg-white/70 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">
          {label}
        </span>
        <a
          href={ebayUrl}
          target="_blank"
          rel="noreferrer"
          className="text-[11px] font-medium text-[var(--slab)] underline-offset-2 hover:underline"
        >
          eBay sold →
        </a>
      </div>

      <div className="space-y-2">
        {sales.map((sale, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <label className="flex min-w-[6.5rem] flex-1 flex-col gap-1">
              <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                Sale {i + 1} $
              </span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="e.g. 42"
                value={sale.price ? String(sale.price) : ''}
                onChange={(e) => {
                  const p = parsePrice(e.target.value)
                  updateRow(i, { price: p ?? 0 })
                }}
                className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-[var(--edge)]/40"
              />
            </label>
            <label className="flex min-w-[7.5rem] flex-1 flex-col gap-1">
              <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                Date (opt.)
              </span>
              <input
                type="date"
                value={sale.soldAt ?? ''}
                onChange={(e) => updateRow(i, { soldAt: e.target.value })}
                className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[var(--edge)]/40"
              />
            </label>
            {sales.length > 1 ? (
              <button
                type="button"
                onClick={() => removeRow(i)}
                className="self-end pb-1.5 text-[11px] text-[var(--muted)] hover:text-[var(--danger)]"
                aria-label={`Remove sale ${i + 1}`}
              >
                ✕
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {sales.length < 5 ? (
          <button
            type="button"
            onClick={addRow}
            className="text-[11px] font-medium text-[var(--slab)] underline-offset-2 hover:underline"
          >
            + Add sale (up to 5)
          </button>
        ) : null}
      </div>

      <label className="mt-2 flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
          Or paste up to 5 lines
        </span>
        <textarea
          rows={2}
          placeholder={'42\n45 2026-03-10\n38'}
          value={bulk}
          onChange={(e) => setBulk(e.target.value)}
          onBlur={applyBulk}
          className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-[var(--edge)]/40"
        />
      </label>
    </div>
  )
}

/**
 * Paste eBay sold CGC floor / 10 / Pristine for a card.
 * Supports multi-sale (last 5 in 30 days) — saved to localStorage.
 */
export function CompCapture({
  card,
  override,
  onSave,
  onClear,
  compact,
  floorGrade = 9,
}: Props) {
  const links = ebaySoldLinksForCard(card, floorGrade)
  const [draft, setDraft] = useState<CompOverride>(() => override ?? {})
  const [open, setOpen] = useState(!compact)

  const setGrade = (key: 'cgc9' | 'cgc10' | 'pristine', g: GradeOverride | undefined) => {
    setDraft((prev) => {
      const next = { ...prev }
      if (g) next[key] = g
      else delete next[key]
      return next
    })
  }

  const handleSave = () => {
    onSave(draft)
    if (compact) setOpen(false)
  }

  if (compact && !open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-[11px] font-medium text-[var(--slab)] underline-offset-2 hover:underline"
      >
        {override ? 'Edit pasted comps' : 'Paste eBay sold'}
      </button>
    )
  }

  return (
    <div
      className={`rounded-xl border border-[var(--line)] bg-[var(--paper-2)]/60 p-3 ${
        compact ? 'mt-2' : ''
      }`}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--ink)]">
            Paste eBay sold comps
            {compact ? (
              <span className="text-[var(--muted)]">
                {' '}
                · {card.name} #{card.number}
              </span>
            ) : null}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--muted)]">
            Open each eBay sold link → paste up to 5 recent sales (30 days). Value = avg of last 5
            in-window, else last sale. Saved in this browser.
          </p>
        </div>
        {compact && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-[11px] text-[var(--muted)] hover:text-[var(--ink)]"
          >
            Close
          </button>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <GradeFields
          label={`${floorGradeLabel(floorGrade)} (floor)`}
          ebayUrl={links.cgc9.url}
          initial={draft.cgc9}
          onChange={(g) => setGrade('cgc9', g)}
        />
        <GradeFields
          label="CGC 10"
          ebayUrl={links.cgc10.url}
          initial={draft.cgc10}
          onChange={(g) => setGrade('cgc10', g)}
        />
        <GradeFields
          label="Pristine"
          ebayUrl={links.pristine.url}
          initial={draft.pristine}
          onChange={(g) => setGrade('pristine', g)}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="rounded-full bg-[var(--slab)] px-4 py-1.5 text-sm font-medium text-[var(--paper)] transition hover:bg-[var(--slab-mid)]"
        >
          Save comps
        </button>
        {override ? (
          <button
            type="button"
            onClick={onClear}
            className="rounded-full border border-[var(--line)] bg-white/70 px-4 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--danger)]"
          >
            Clear overrides
          </button>
        ) : null}
        <span className="text-[11px] text-[var(--muted)]">
          Investment uses feed raw; graded numbers from your paste override the empty feed.
        </span>
      </div>
    </div>
  )
}
