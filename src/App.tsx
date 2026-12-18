import { useEffect, useMemo, useState } from 'react'
import { Assumptions } from './components/Assumptions'
import { PlayTable } from './components/PlayTable'
import { loadPlays } from './data/loadPlays'
import type { CardPlay, CostAssumptions, GradeLabel } from './data/types'
import { buildPlayboard, DEFAULT_COSTS, money, multiple } from './lib/calculate'

export default function App() {
  const [plays, setPlays] = useState<CardPlay[]>([])
  const [sourceLabel, setSourceLabel] = useState('loading…')
  const [mode, setMode] = useState<'sample' | 'live'>('sample')
  const [costs, setCosts] = useState<CostAssumptions>(DEFAULT_COSTS)
  const [query, setQuery] = useState('')
  const [playsOnly, setPlaysOnly] = useState(true)
  const [grades, setGrades] = useState<GradeLabel[]>(['CGC 10', 'CGC Pristine'])

  useEffect(() => {
    let cancelled = false
    loadPlays().then((result) => {
      if (cancelled) return
      setPlays(result.plays)
      setMode(result.mode)
      setSourceLabel(result.sourceLabel)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return plays
    return plays.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.set.toLowerCase().includes(q) ||
        c.number.toLowerCase().includes(q),
    )
  }, [plays, query])

  const rows = useMemo(
    () => buildPlayboard(filteredCards, costs, grades),
    [filteredCards, costs, grades],
  )

  const playCount = rows.filter((r) => r.isPlay).length
  const best = rows.find((r) => r.isPlay) ?? rows[0]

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
      <header className="rise mb-10">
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
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <h1 className="display text-[clamp(2.6rem,7vw,4.4rem)] leading-[0.95] text-[var(--ink)]">
              Low-cost raw → CGC → Fanatics auction
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Hunt cheap raw cards where CGC 9 covers your investment and CGC 10 / Pristine
              upside is at least {costs.minUpsideMultiple}× — then grade via Fanatics and let
              them auction.
            </p>
          </div>

          <div className="slab-sheen edge-pulse relative overflow-hidden rounded-2xl p-5 text-[var(--paper)]">
            <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[var(--edge)]/20 blur-2xl" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--edge-bright)]">
              Top upside right now
            </p>
            {best ? (
              <>
                <p className="display mt-2 text-3xl leading-tight">
                  {best.card.name}{' '}
                  <span className="text-[var(--edge-bright)]">{best.grade}</span>
                </p>
                <p className="mt-1 text-sm text-white/70">
                  {best.card.set} · #{best.card.number}
                </p>
                <div className="mt-4 flex flex-wrap gap-6">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/50">Upside</p>
                    <p className="text-2xl font-semibold tabular-nums">
                      {multiple(best.upsideMultiple)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/50">
                      Invest → graded
                    </p>
                    <p className="text-2xl font-semibold tabular-nums">
                      {money(best.investment)} → {money(best.gradedPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/50">CGC 9 floor</p>
                    <p className="text-2xl font-semibold tabular-nums">
                      {best.cgc9SaleCount === 0 ? '—' : money(best.cgc9Value)}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-white/70">Loading comps…</p>
            )}
          </div>
        </div>
      </header>

      <div className="rise rise-delay-1 mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(['CGC 10', 'CGC Pristine'] as GradeLabel[]).map((g) => {
            const on = grades.includes(g)
            return (
              <button
                key={g}
                type="button"
                onClick={() => toggleGrade(g)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  on
                    ? 'bg-[var(--slab)] text-[var(--paper)]'
                    : 'border border-[var(--line)] bg-white/50 text-[var(--muted)]'
                }`}
              >
                {g}
              </button>
            )
          })}
          <label className="ml-1 flex cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] bg-white/50 px-3.5 py-1.5 text-sm text-[var(--muted)]">
            <input
              type="checkbox"
              checked={playsOnly}
              onChange={(e) => setPlaysOnly(e.target.checked)}
              className="accent-[var(--slab)]"
            />
            Plays only
            <span className="tabular-nums text-[var(--slab)]">({playCount})</span>
          </label>
        </div>

        <input
          type="search"
          placeholder="Search name, set, number…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-full border border-[var(--line)] bg-white/70 px-4 py-2.5 text-sm outline-none ring-[var(--edge)]/40 placeholder:text-[var(--muted)] focus:ring-2 sm:max-w-xs"
        />
      </div>

      <div className="mb-8 space-y-6">
        <Assumptions costs={costs} onChange={setCosts} />
        <PlayTable rows={rows} playsOnly={playsOnly} />
      </div>

      <footer className="border-t border-[var(--line)] pt-6 text-xs leading-relaxed text-[var(--muted)]">
        <p>
          Data source: <span className="text-[var(--ink)]">{sourceLabel}</span>. Sample comps are
          illustrative — always verify on eBay sold listings before submitting through Fanatics /
          CGC. Built for GitHub Pages; live feeds can land in{' '}
          <code className="text-[var(--slab)]">public/data/plays.json</code>.
        </p>
        <p className="mt-2">
          Client scope questions live in{' '}
          <code className="text-[var(--slab)]">CLIENT-QUESTIONS.md</code>.
        </p>
      </footer>
    </div>
  )
}
