import { useState } from 'react'
import type { CardPlay, CompOverride, GradeOverride } from '../data/types'
import { ebaySoldLinksForCard } from '../lib/ebaySearch'

interface Props {
  card: CardPlay
  override?: CompOverride
  onSave: (patch: CompOverride) => void
  onClear: () => void
  /** Compact inline in table vs expanded panel */
  compact?: boolean
}

function parsePrice(raw: string): number | undefined {
  const cleaned = raw.replace(/[$,\s]/g, '')
  if (!cleaned) return undefined
  const n = Number(cleaned)
  if (!Number.isFinite(n) || n <= 0) return undefined
  return n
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
  const [price, setPrice] = useState(initial?.price ? String(initial.price) : '')
  const [soldAt, setSoldAt] = useState(initial?.soldAt ?? '')

  const commit = (nextPrice: string, nextSold: string) => {
    const p = parsePrice(nextPrice)
    if (p == null) {
      onChange(undefined)
      return
    }
    onChange({
      price: p,
      soldAt: nextSold.trim() || undefined,
    })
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
      <div className="flex flex-wrap gap-2">
        <label className="flex min-w-[7rem] flex-1 flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Last sold $
          </span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="e.g. 42"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            onBlur={() => commit(price, soldAt)}
            className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm tabular-nums outline-none focus:ring-2 focus:ring-[var(--edge)]/40"
          />
        </label>
        <label className="flex min-w-[8rem] flex-1 flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Sold date (opt.)
          </span>
          <input
            type="date"
            value={soldAt}
            onChange={(e) => {
              setSoldAt(e.target.value)
              commit(price, e.target.value)
            }}
            className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[var(--edge)]/40"
          />
        </label>
      </div>
    </div>
  )
}

/**
 * Paste eBay last-sold CGC 9 / 10 / Pristine for a card.
 * Saved to localStorage — recomputes floor / upside / play without a paid API.
 * Parent should remount with key={card.id + savedAt} when override changes.
 */
export function CompCapture({ card, override, onSave, onClear, compact }: Props) {
  const links = ebaySoldLinksForCard(card)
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
            Paste eBay last sold
            {compact ? (
              <span className="text-[var(--muted)]">
                {' '}
                · {card.name} #{card.number}
              </span>
            ) : null}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--muted)]">
            Open each eBay sold link → copy the latest CGC price → paste here. Saved in this
            browser (override, not feed).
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
          label="CGC 9 (floor)"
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
