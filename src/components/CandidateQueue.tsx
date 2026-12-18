import type {
  CardPlay,
  CompOverride,
  CompOverridesMap,
  FloorGrade,
  PlayMetrics,
} from '../data/types'
import {
  displayCardTitle,
  rarityLabel,
  tcgPlayerBuyUrl,
} from '../lib/cardIdentity'
import { floorGradeLabel, money, multiple } from '../lib/calculate'
import { ebaySoldLinksForCard } from '../lib/ebaySearch'
import { CompCapture } from './CompCapture'

/** Keep Mark’s daily loop short — not a 400-row spreadsheet. */
export const SESSION_BATCH = 20

interface Props {
  /** One row per card (deduped) needing CGC comps, sorted by investment. */
  candidates: PlayMetrics[]
  overrides: CompOverridesMap
  skippedIds: Set<string>
  onSave: (cardId: string, patch: CompOverride) => void
  onClear: (cardId: string) => void
  onSkip: (cardId: string) => void
  onUnskipAll: () => void
  floorGrade?: FloorGrade
  minUpsideMultiple?: number
}

function dedupeCandidates(candidates: PlayMetrics[]): { card: CardPlay; row: PlayMetrics }[] {
  const seen = new Set<string>()
  const unique: { card: CardPlay; row: PlayMetrics }[] = []
  for (const row of candidates) {
    if (seen.has(row.card.id)) continue
    seen.add(row.card.id)
    unique.push({ card: row.card, row })
  }
  return unique
}

/**
 * Daily session: shortlist of cards to buy/verify — not a wall of empty table rows.
 * Buy on TCGPlayer → check eBay sold → paste → next.
 */
export function CandidateQueue({
  candidates,
  overrides,
  skippedIds,
  onSave,
  onClear,
  onSkip,
  onUnskipAll,
  floorGrade = 9,
  minUpsideMultiple = 2,
}: Props) {
  const unique = dedupeCandidates(candidates)
  const floorLabel = floorGradeLabel(floorGrade)
  const active = unique.filter(({ card }) => !skippedIds.has(card.id))
  const batch = active.slice(0, SESSION_BATCH)
  const skippedCount = unique.length - active.length
  const remainingAfterBatch = Math.max(0, active.length - batch.length)

  if (unique.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/40 px-6 py-14 text-center">
        <p className="display text-3xl text-[var(--slab)]">Queue clear</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Every card in this band has CGC floor + upside comps. Switch to Plays only to see what
          cleared Mark&apos;s rules.
        </p>
      </div>
    )
  }

  if (batch.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/40 px-6 py-14 text-center">
        <p className="display text-3xl text-[var(--slab)]">Batch done</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          You skipped {skippedCount} card{skippedCount === 1 ? '' : 's'} in this band.
        </p>
        <button
          type="button"
          onClick={onUnskipAll}
          className="mt-4 rounded-full bg-[var(--slab)] px-4 py-2 text-sm font-medium text-[var(--paper)]"
        >
          Reset skips — show again
        </button>
      </div>
    )
  }

  return (
    <div className="rise rise-delay-3 space-y-3">
      <div className="rounded-2xl border border-[var(--line)] bg-white/55 px-4 py-3 backdrop-blur-sm sm:px-5">
        <h2 className="display text-2xl text-[var(--slab)]">Today&apos;s check list</h2>
        <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
          {batch.length} of {active.length} left in band (cheapest investment first)
          {skippedCount > 0 ? ` · ${skippedCount} skipped` : ''}
          {remainingAfterBatch > 0
            ? ` · +${remainingAfterBatch} more after this batch`
            : ''}
          . For each card: buy raw on TCGPlayer → open CGC sold on eBay → paste up to 5 recent
          sales → Save.
        </p>
        {skippedCount > 0 && (
          <button
            type="button"
            onClick={onUnskipAll}
            className="mt-2 text-[11px] font-medium text-[var(--slab)] underline-offset-2 hover:underline"
          >
            Reset skips
          </button>
        )}
      </div>

      <ul className="space-y-3">
        {batch.map(({ card, row }, i) => {
          const links = ebaySoldLinksForCard(card, floorGrade)
          const ov = overrides[card.id]
          const buyUrl = tcgPlayerBuyUrl(card)
          const rarity = rarityLabel(card)
          const title = displayCardTitle(card)
          const editionBit =
            card.edition === '1st'
              ? '1st'
              : card.edition === 'unlimited'
                ? 'Unl'
                : card.edition === 'shadowless'
                  ? 'Shadowless'
                  : null
          return (
            <li
              key={card.id}
              className="rounded-2xl border border-[var(--line)] bg-white/60 p-4 backdrop-blur-sm transition hover:border-[var(--slab)]/25"
              style={{ animationDelay: `${0.02 * i}s` }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-medium text-[var(--ink)]">
                    {title}{' '}
                    <span className="text-[var(--muted)]">#{card.number}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {card.game === 'one_piece' ? 'One Piece · ' : ''}
                    {card.set}
                    {rarity ? ` · ${rarity}` : ''}
                    {editionBit ? ` · ${editionBit}` : ''}
                    {card.language !== 'EN' ? ` · ${card.language}` : ''}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-sm">
                    <span className="tabular-nums">
                      Raw <strong>{money(card.rawPrice)}</strong>
                    </span>
                    <span className="tabular-nums text-[var(--muted)]">
                      Inv. {money(row.investment)}
                    </span>
                    <span className="tabular-nums text-[var(--muted)]">
                      Need {floorLabel} ≥ {money(row.investment)} · 10/Pristine ≥{' '}
                      {money(row.investment * minUpsideMultiple)}
                    </span>
                    {ov ? (
                      <span className="rounded bg-[var(--edge)]/25 px-1.5 py-0.5 text-[11px] font-semibold text-[#6b5420]">
                        Has override
                      </span>
                    ) : null}
                    {!row.needsCgcComps && (
                      <span className="text-[11px] font-semibold text-[var(--slab)]">
                        {row.isPlay
                          ? `Play · ${multiple(row.upsideMultiple)}`
                          : `Comps in · ${multiple(row.upsideMultiple)} upside`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {buyUrl ? (
                    <a
                      href={buyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-[var(--slab)] px-3 py-1.5 text-xs font-semibold text-[var(--paper)] transition hover:bg-[var(--slab-mid)]"
                    >
                      Buy raw (TCGPlayer) →
                    </a>
                  ) : null}
                  {(
                    [
                      ['cgc9', links.cgc9],
                      ['cgc10', links.cgc10],
                      ['pristine', links.pristine],
                    ] as const
                  ).map(([key, link]) => (
                    <a
                      key={key}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      title={link.query}
                      className="rounded-full border border-[var(--line)] bg-white/80 px-3 py-1.5 text-xs font-medium text-[var(--slab)] transition hover:border-[var(--slab)]/40 hover:bg-white"
                    >
                      {link.label} sold →
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => onSkip(card.id)}
                    className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    Skip for now
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <CompCapture
                  key={`${card.id}:${ov?.savedAt ?? 'empty'}:${floorGrade}`}
                  card={card}
                  override={ov}
                  floorGrade={floorGrade}
                  onSave={(patch) => onSave(card.id, patch)}
                  onClear={() => onClear(card.id)}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
