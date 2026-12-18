import { useEffect, useMemo, useState } from 'react'
import { Assumptions } from './components/Assumptions'
import { CandidateQueue } from './components/CandidateQueue'
import { FeedStatus } from './components/FeedStatus'
import { PlayTable } from './components/PlayTable'
import { loadPlays } from './data/loadPlays'
import type {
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
import {
  clearSkipped,
  loadSkipped,
  saveSkipped,
  skipCard,
  type SkippedMap,
} from './lib/sessionSkip'

/** Mark’s useful band: cheap enough that CGC 9 can cover inv. after $11 grade. */
const DEFAULT_RAW_RANGE: RawPriceRange = { min: 3, max: 30 }

export default function App() {
  const [plays, setPlays] = useState<Awaited<ReturnType<typeof loadPlays>>['plays']>([])
  const [sourceLabel, setSourceLabel] = useState('loading…')
  const [updatedAt, setUpdatedAt] = useState<string | undefined>()
  const [mode, setMode] = useState<'sample' | 'live'>('sample')
  const [costs, setCosts] = useState<CostAssumptions>(DEFAULT_COSTS)
  const [rawRange, setRawRange] = useState<RawPriceRange>(DEFAULT_RAW_RANGE)
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('candidates')
  const [grades, setGrades] = useState<GradeLabel[]>(['CGC 10', 'CGC Pristine'])
  const [overrides, setOverrides] = useState<CompOverridesMap>(() => loadCompOverrides())
  const [skipped, setSkipped] = useState<SkippedMap>(() => loadSkipped())
  // Mark’s flow: set today’s costs first — panel open by default on desktop.
  const [showCosts, setShowCosts] = useState(true)

  useEffect(() => {
    let cancelled = false
    loadPlays().then((result) => {
      if (cancelled) return
      setPlays(result.plays)
      setMode(result.mode)
      setSourceLabel(result.sourceLabel)
      setUpdatedAt(result.updatedAt)
      // Live feed has no graded comps — session queue is the product.
      if (result.mode === 'live') {
        setViewMode('candidates')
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

  const persistSkipped = (next: SkippedMap) => {
    setSkipped(next)
    saveSkipped(next)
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

  const playCount = useMemo(() => {
    const ids = new Set(rows.filter((r) => r.isPlay).map((r) => r.card.id))
    return ids.size
  }, [rows])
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
  /** Unique cards still missing CGC comps — not grade-duplicated table rows. */
  const needsCompsCount = candidateCardCount

  const bestPlay = rows.find((r) => r.isPlay)
  const overrideCount = Object.keys(overrides).length
  const skippedIds = useMemo(() => new Set(Object.keys(skipped)), [skipped])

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
      <header className="rise mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--slab)]">
            Slab Edge
          </p>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
              mode === 'sample'
                ? 'bg-[var(--danger)]/15 text-[var(--danger)]'
                : 'bg-[var(--slab)]/15 text-[var(--slab)]'
            }`}
          >
            {mode === 'sample' ? 'Demo only — not Mark’s list' : 'Live TCGCSV'}
          </span>
          {overrideCount > 0 && (
            <span className="rounded-full border border-[var(--edge)]/40 bg-[var(--edge)]/20 px-2.5 py-1 text-[11px] font-medium text-[#6b5420]">
              {overrideCount} pasted · {playCount} play{playCount === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <h1 className="display mt-5 text-[clamp(2.2rem,6vw,3.6rem)] leading-[0.95] text-[var(--ink)]">
          Mark&apos;s grading scan
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Set today&apos;s costs → build the contender list → buy NM on TCGPlayer → paste eBay floor
          (CGC {costs.floorGrade}) / 10 / Pristine sales (up to 5 in 30 days) → keep anything where
          the floor covers investment (raw + ${costs.gradingFee}) and 10/Pristine is ≥{' '}
          {costs.minUpsideMultiple}×. Pokémon + One Piece · EN/JP · all eras.
        </p>

        {bestPlay ? (
          <div className="mt-5 max-w-xl rounded-2xl border border-[var(--edge)]/40 bg-[var(--edge)]/15 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b5420]">
              Cleared play in band
            </p>
            <p className="mt-1 font-medium text-[var(--ink)]">
              {bestPlay.card.name} · {bestPlay.grade} · {multiple(bestPlay.upsideMultiple)} upside ·
              inv. {money(bestPlay.investment)}
            </p>
          </div>
        ) : null}
      </header>

      {mode === 'sample' && (
        <div className="mb-6 rounded-2xl border border-[var(--danger)]/30 bg-[var(--danger)]/[0.08] px-4 py-3 text-sm text-[var(--danger)]">
          Bundled sample comps are <strong>fake demo numbers</strong> — they do not change Mark&apos;s
          buying routine. Deploy/live needs <code className="text-[var(--ink)]">plays.json</code>{' '}
          from the TCGCSV Action.
        </div>
      )}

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
              Only scan cards between $X and $Y (default $3–$30 for low-cost Fanatics plays)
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
            {filteredCards.length} cards in band
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setViewMode('candidates')
                setShowCosts(false)
              }}
              className="rounded-full bg-[var(--slab)] px-4 py-2 text-sm font-semibold text-[var(--paper)] shadow-sm transition hover:bg-[var(--slab-mid)]"
            >
              Build today&apos;s list ({candidateCardCount})
            </button>
            {(
              [
                ['candidates', `Today’s list`],
                ['plays', `Plays (${playCount})`],
                ['all', 'Full table'],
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
                      ? 'bg-[var(--edge)]/35 text-[#6b5420]'
                      : 'border border-[var(--line)] bg-white/50 text-[var(--muted)]'
                  }`}
                >
                  {label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setShowCosts((v) => !v)}
              className="rounded-full border border-[var(--line)] bg-white/50 px-3.5 py-1.5 text-sm text-[var(--muted)]"
            >
              {showCosts ? 'Hide costs' : 'Costs'}
            </button>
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
        {showCosts ? <Assumptions costs={costs} onChange={setCosts} /> : null}
        {viewMode === 'candidates' ? (
          <CandidateQueue
            candidates={candidateRows}
            overrides={overrides}
            skippedIds={skippedIds}
            floorGrade={costs.floorGrade}
            minUpsideMultiple={costs.minUpsideMultiple}
            onSave={handleSaveOverride}
            onClear={handleClearOverride}
            onSkip={(id) => persistSkipped(skipCard(skipped, id))}
            onUnskipAll={() => persistSkipped(clearSkipped())}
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
          Floor: CGC {costs.floorGrade} sold (avg last 5 in 30d, else last sale) ≥ raw + grading +
          shipping. Play: also CGC 10/Pristine ≥ {costs.minUpsideMultiple}× investment. Pasted comps
          stay in this browser only. See docs/v1-product-decisions.md.
        </p>
      </footer>
    </div>
  )
}
