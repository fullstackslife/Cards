import type { PlaysFeedMeta } from '../data/types'

const STALE_MS = 36 * 60 * 60 * 1000 // ~1.5 days — daily Action + buffer

function formatUpdatedAt(iso?: string): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-US', {
    timeZone: 'America/New_York',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function ageLabel(iso?: string): { stale: boolean; ageText: string } | null {
  if (!iso) return null
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return null
  const age = Date.now() - t
  const hours = Math.floor(age / (60 * 60 * 1000))
  const days = Math.floor(hours / 24)
  const ageText =
    days >= 1
      ? `${days} day${days === 1 ? '' : 's'} ago`
      : hours >= 1
        ? `${hours} hour${hours === 1 ? '' : 's'} ago`
        : 'just now'
  return { stale: age > STALE_MS, ageText }
}

interface Props {
  meta: PlaysFeedMeta
  cardCount: number
  needsCompsCount: number
}

/** Prominent feed freshness — sourceLabel + updatedAt; warn when stale or empty. */
export function FeedStatus({ meta, cardCount, needsCompsCount }: Props) {
  const updatedLabel = formatUpdatedAt(meta.updatedAt)
  const age = ageLabel(meta.updatedAt)
  const empty = cardCount === 0
  const sample = meta.mode === 'sample'
  const stale = Boolean(age?.stale) && meta.mode === 'live'

  let tone: 'ok' | 'warn' | 'bad' = 'ok'
  if (empty || sample) tone = 'bad'
  else if (stale) tone = 'warn'

  const border =
    tone === 'bad'
      ? 'border-[var(--danger)]/35 bg-[var(--danger)]/[0.06]'
      : tone === 'warn'
        ? 'border-[var(--edge)]/50 bg-[var(--edge)]/[0.12]'
        : 'border-[var(--line)] bg-white/55'

  return (
    <aside
      className={`rise mb-6 rounded-2xl border px-4 py-3.5 backdrop-blur-sm sm:px-5 ${border}`}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--slab)]">
          Price feed
        </p>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
            sample
              ? 'bg-[var(--edge)]/30 text-[#6b5420]'
              : 'bg-[var(--slab)]/15 text-[var(--slab)]'
          }`}
        >
          {sample ? 'Sample fallback' : 'Live'}
        </span>
        {stale && (
          <span className="rounded-full bg-[var(--edge)]/35 px-2 py-0.5 text-[11px] font-semibold text-[#6b5420]">
            Possibly stale
          </span>
        )}
        {empty && (
          <span className="rounded-full bg-[var(--danger)]/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--danger)]">
            Empty feed
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-[var(--ink)]">
        <span className="font-medium">{meta.sourceLabel}</span>
      </p>

      <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
        {updatedLabel ? (
          <>
            Updated <span className="text-[var(--ink)]">{updatedLabel} ET</span>
            {age ? ` (${age.ageText})` : null}
            {stale
              ? ' — feed may be behind; re-run Actions → Update plays feed if prices look off.'
              : null}
          </>
        ) : sample || empty ? (
          <>
            No live <code className="text-[var(--slab)]">plays.json</code> timestamp — run{' '}
            <code className="text-[var(--slab)]">npm run build:plays</code> or the Update plays feed
            Action.
          </>
        ) : (
          'No updatedAt on feed file.'
        )}
        {!empty && needsCompsCount > 0 ? (
          <>
            {' '}
            · {needsCompsCount} card{needsCompsCount === 1 ? '' : 's'} still need pasted eBay CGC
            comps — use Today&apos;s list (not the full table).
          </>
        ) : null}
        {sample ? (
          <>
            {' '}
            Sample prices and “plays” are illustrative only — do not buy from them.
          </>
        ) : null}
      </p>
    </aside>
  )
}
