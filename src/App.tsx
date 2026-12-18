import { useEffect, useMemo, useState } from 'react'
import { Assumptions } from './components/Assumptions'
import { CandidateQueue } from './components/CandidateQueue'
import { FeedStatus } from './components/FeedStatus'
import { PlayTable } from './components/PlayTable'
import { loadPlays } from './data/loadPlays'
import type {
  CardPlay,
  CompOverride,
  CompOverridesMap,
  CostAssumptions,
  GradeLabel,
  RawPriceRange,
  ViewMode,
} from './data/types'
import { buildPlayboard, DEFAULT_COSTS, money, multiple } from './lib/calculate'
import {
  applyAllOverrides,
  clearCompOverride,
  loadCompOverrides,
  saveCompOverrides,
  upsertCompOverride,
} from './lib/compOverrides'

const DEFAULT_RAW_RANGE: RawPriceRange = { min: 0, max: 100 }

export default function App() {
  const [plays, setPlays] = useState<CardPlay[]>([])
  const [sourceLabel, setSourceLabel] = useState('loading…')
  const [updatedAt, setUpdatedAt] = useState<string | undefined>()
  const [mode, setMode] = useState<'sample' | 'live'>('sample')
  const [costs, setCosts] = useState<CostAssumptions>(DEFAULT_COSTS)
  const [rawRange, setRawRange] = useState<RawPriceRange>(DEFAULT_RAW_RANGE)
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('candidates')
  const [grades, setGrades] = useState<GradeLabel[]>(['CGC 10', 'CGC Pristine'])
  const [overrides, setOverrides] = useState<CompOverridesMap>(() => loadCompOverrides())

  useEffect(() => {
    let cancelled = false
    loadPlays().then((result) => {
      if (cancelled) return
      setPlays(result.plays)
      setMode(result.mode)
      setSourceLabel(result.sourceLabel)
      setUpdatedAt(result.updatedAt)
      // Live TCGCSV feeds rarely have graded comps — default to candidate queue.
      if (result.mode === 'live') {
        const needs = result.plays.filter(
          (c) => c.cgc9.length === 0 || (c.cgc10.length === 0 && c.pristine.length === 0),
        ).length
        setViewMode(needs > result.plays.length * 0.5 ? 'candidates' : 'all')
      } else {
        setViewMode('all')
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  const persistOverrides = (next: CompOverridesMap) => {
    setOverrides(next)
    saveCompOverrides(next)
  }

  const handleSaveOverride = (cardId: string, patch: CompOverride) => {
    persistOverrides(upsertCompOverride(overrides, cardId, patch))
  }

  const handleClearOverride = (cardId: string) => {
    persistOverrides(clearCompOverride(overrides, cardId))
  }

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase()
    const min = Number.isFinite(rawRange.min) ? rawRange.min : 0
    const max = Number.isFinite(rawRange.max) ? rawRange.max : Number.POSITIVE_INFINITY
    return plays.filter((c) => {
      if (c.rawPrice < min || c.rawPrice > max) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.set.toLowerCase().includes(q) ||
        c.number.toLowerCase().includes(q)
      )
    })
  }, [plays, query, rawRange])

  const cardsWithOverrides = useMemo(
    () => applyAllOverrides(filteredCards, overrides),
    [filteredCards, overrides],
  )

  const rows = useMemo(
    () => buildPlayboard(cardsWithOverrides, costs, grades, overrides),
    [cardsWithOverrides, costs, grades, overrides],
  )

  const playCount = rows.filter((r) => r.isPlay).length
  const needsCompsCount = rows.filter((r) => r.needsCgcComps).length
  const candidateRows = useMemo(
    () =>
      rows
        .filter((r) => r.needsCgcComps)
        .sort(
          (a, b) =>
            a.investment - b.investment || a.card.rawPrice - b.card.rawPrice,
        ),
    [rows],
  )
  const candidateCardCount = useMemo(() => {
    const ids = new Set(candidateRows.map((r) => r.card.id))
    return ids.size
  }, [candidateRows])

  const best = rows.find((r) => r.isPlay) ?? rows.find((r) => !r.needsCgcComps) ?? rows[0]
  const overrideCount = Object.keys(overrides).length

  const toggleGrade = (grade: GradeLabel) => {
    setGrades((prev) => {
      if (prev.includes(grade)) {
        if (prev.length === 1) return prev
        return prev.filter((g) => g !== grade)
      }
      return [...prev, grade]
    })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <header className="rise mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--slab)]">
            Slab Edge
          </p>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
              mode === 'sample'
                ? 'bg-[var(--edge)]/25 text-[#6b5420]'
                : 'bg-[var(--slab)]/15 text-[var(--slab)]'
            }`}
          >
            {mode === 'sample' ? 'Sample data' : 'Live feed'}
          </span>
          {overrideCount > 0 && (
            <span className="rounded-full border border-[var(--edge)]/40 bg-[var(--edge)]/20 px-2.5 py-1 text-[11px] font-medium text-[#6b5420]">
              {overrideCount} pasted override{overrideCount === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <h1 className="display text-[clamp(2.6rem,7vw,4.4rem)] leading-[0.95] text-[var(--ink)]">
              Scan low-cost raw for CGC plays
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Set a raw price band, open eBay sold for CGC 9 / 10 / Pristine, paste last sold, and
              see if floor covers investment (raw + $11) with upside ≥ {costs.minUpsideMultiple}× —
              Fanatics grades and auctions.
            </p>
          </div>

          <div className="slab-sheen edge-pulse relative overflow-hidden rounded-2xl p-5 text-[var(--paper)]">
            <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[var(--edge)]/20 blur-2xl" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--edge-bright)]">
              {best?.isPlay ? 'Top upside in band' : 'Top card in band'}
            </p>
            {best ? (
              <>
                <p className="display mt-2 text-3xl leading-tight">
                  {best.card.name}{' '}
                  <span className="text-[var(--edge-bright)]">{best.grade}</span>
                </p>
                <p className="mt-1 text-sm text-white/70">
                  {best.card.set} · #{best.card.number} · raw {money(best.card.rawPrice)}
                </p>
                <div className="mt-4 flex flex-wrap gap-6">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/50">Investment</p>
                    <p className="text-2xl font-semibold tabular-nums">
                      {money(best.investment)}
                    </p>
                  </div>
                  {best.needsCgcComps ? (
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-white/50">Status</p>
                      <p className="text-lg font-semibold text-[var(--edge-bright)]">
                        Needs CGC comps
                      </p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/50">Upside</p>
                        <p className="text-2xl font-semibold tabular-nums">
                          {multiple(best.upsideMultiple)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/50">
                          CGC 9
                        </p>
                        <p className="text-2xl font-semibold tabular-nums">
                          {best.cgc9SaleCount === 0 ? '—' : money(best.cgc9Value)}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-white/70">No cards in this raw band…</p>
            )}
          </div>
        </div>
      </header>

      <FeedStatus
        meta={{ sourceLabel, updatedAt, mode }}
        cardCount={plays.length}
        needsCompsCount={needsCompsCount}
      />

      <div className="rise rise-delay-1 mb-6 space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-white/50 p-4 backdrop-blur-sm sm:flex-row sm:flex-wrap sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
              Raw price range
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--muted)]">
              Mark’s filter: only scan cards between $X and $Y (TCGCSV market ≈ NM)
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-[var(--muted)]">Min $</span>
            <input
              type="number"
              min={0}
              step={1}
              value={rawRange.min}
              onChange={(e) =>
                setRawRange((r) => ({ ...r, min: Number(e.target.value) }))
              }
              className="w-24 rounded-md border border-[var(--line)] bg-white/70 px-3 py-2 tabular-nums outline-none focus:ring-2 focus:ring-[var(--edge)]/40"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-[var(--muted)]">Max $</span>
            <input
              type="number"
              min={0}
              step={1}
              value={rawRange.max}
              onChange={(e) =>
                setRawRange((r) => ({ ...r, max: Number(e.target.value) }))
              }
              className="w-24 rounded-md border border-[var(--line)] bg-white/70 px-3 py-2 tabular-nums outline-none focus:ring-2 focus:ring-[var(--edge)]/40"
            />
          </label>
          <p className="text-xs text-[var(--muted)] sm:ml-auto">
            Showing {filteredCards.length} of {plays.length} cards
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['candidates', `Check on eBay (${candidateCardCount})`],
                ['all', 'All rows'],
                ['plays', `Plays only (${playCount})`],
              ] as const
            ).map(([id, label]) => {
              const on = viewMode === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    on
                      ? 'bg-[var(--slab)] text-[var(--paper)]'
                      : 'border border-[var(--line)] bg-white/50 text-[var(--muted)]'
                  }`}
                >
                  {label}
                </button>
              )
            })}
            <span className="mx-1 hidden h-5 w-px bg-[var(--line)] sm:inline-block" />
            {(['CGC 10', 'CGC Pristine'] as GradeLabel[]).map((g) => {
              const on = grades.includes(g)
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGrade(g)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    on
                      ? 'bg-[var(--edge)]/35 text-[#6b5420]'
                      : 'border border-[var(--line)] bg-white/50 text-[var(--muted)]'
                  }`}
                >
                  {g}
                </button>
              )
            })}
          </div>

          <input
            type="search"
            placeholder="Search name, set, number…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-[var(--line)] bg-white/70 px-4 py-2.5 text-sm outline-none ring-[var(--edge)]/40 placeholder:text-[var(--muted)] focus:ring-2 sm:max-w-xs"
          />
        </div>
      </div>

      <div className="mb-8 space-y-6">
        <Assumptions costs={costs} onChange={setCosts} />
        {viewMode === 'candidates' ? (
          <CandidateQueue
            candidates={candidateRows}
            overrides={overrides}
            onSave={handleSaveOverride}
            onClear={handleClearOverride}
          />
        ) : (
          <PlayTable
            rows={rows}
            playsOnly={viewMode === 'plays'}
            overrides={overrides}
            onSaveOverride={handleSaveOverride}
            onClearOverride={handleClearOverride}
          />
        )}
      </div>

      <footer className="border-t border-[var(--line)] pt-6 text-xs leading-relaxed text-[var(--muted)]">
        <p>
          Formula: (raw + grading) ≤ CGC 9 last sold, and CGC 10/Pristine ≥{' '}
          {costs.minUpsideMultiple}× investment. Data:{' '}
          <span className="text-[var(--ink)]">{sourceLabel}</span>
          {mode === 'sample'
            ? ' — sample fallback (live feed empty).'
            : ' — live TCGCSV feed; paste eBay last sold for graded comps (no free sold API).'}{' '}
          Pasted comps stay in this browser only. Always verify sold listings before Fanatics / CGC.
        </p>
        <p className="mt-2">
          Free feeds & refresh docs in <code className="text-[var(--slab)]">README.md</code>.
        </p>
      </footer>
    </div>
  )
}
