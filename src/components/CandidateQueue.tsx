import type { CardPlay, CompOverride, CompOverridesMap, PlayMetrics } from '../data/types'
import { money, multiple } from '../lib/calculate'
import { ebaySoldLinksForCard } from '../lib/ebaySearch'
import { CompCapture } from './CompCapture'

interface Props {
  /** One row per card (deduped) needing CGC comps, sorted by investment. */
  candidates: PlayMetrics[]
  overrides: CompOverridesMap
  onSave: (cardId: string, patch: CompOverride) => void
  onClear: (cardId: string) => void
}

/**
 * "Check on eBay" queue — cards missing graded comps, sorted by investment / raw.
 * Separate CGC 9 / 10 / Pristine sold links + paste capture so the TCGCSV scan is usable.
 */
export function CandidateQueue({ candidates, overrides, onSave, onClear }: Props) {
  if (candidates.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/40 px-6 py-14 text-center">
        <p className="display text-3xl text-[var(--slab)]">Queue clear</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Every card in this band has CGC floor + upside comps (feed or your paste). Switch to All
          or Plays only.
        </p>
      </div>
    )
  }

  // Deduplicate by card id — buildPlayboard emits one row per grade
  const seen = new Set<string>()
  const unique: { card: CardPlay; row: PlayMetrics }[] = []
  for (const row of candidates) {
    if (seen.has(row.card.id)) continue
    seen.add(row.card.id)
    unique.push({ card: row.card, row })
  }

  return (
    <div className="rise rise-delay-3 space-y-3">
      <div className="rounded-2xl border border-[var(--line)] bg-white/55 px-4 py-3 backdrop-blur-sm sm:px-5">
        <h2 className="display text-2xl text-[var(--slab)]">Check on eBay</h2>
        <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
          {unique.length} card{unique.length === 1 ? '' : 's'} missing CGC comps — cheapest
          investment first. Open sold search → paste last sold → see if it&apos;s a play.
        </p>
      </div>

      <ul className="space-y-3">
        {unique.map(({ card, row }, i) => {
          const links = ebaySoldLinksForCard(card)
          const ov = overrides[card.id]
          return (
            <li
              key={card.id}
              className="rounded-2xl border border-[var(--line)] bg-white/60 p-4 backdrop-blur-sm transition hover:border-[var(--slab)]/25"
              style={{ animationDelay: `${0.02 * i}s` }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-medium text-[var(--ink)]">
                    {card.name}{' '}
                    <span className="text-[var(--muted)]">#{card.number}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {card.set}
                    {card.language !== 'EN' ? ` · ${card.language}` : ''}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-sm">
                    <span className="tabular-nums">
                      Raw <strong>{money(card.rawPrice)}</strong>
                    </span>
                    <span className="tabular-nums text-[var(--muted)]">
                      Inv. {money(row.investment)}
                    </span>
                    {ov ? (
                      <span className="rounded bg-[var(--edge)]/25 px-1.5 py-0.5 text-[11px] font-semibold text-[#6b5420]">
                        Has override
                      </span>
                    ) : (
                      <span className="rounded bg-[#6b5420]/15 px-1.5 py-0.5 text-[11px] font-medium text-[#6b5420]">
                        Needs CGC comps
                      </span>
                    )}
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
                      className="rounded-full border border-[var(--line)] bg-white/80 px-3 py-1.5 text-xs font-medium text-[var(--slab)] transition hover:border-[var(--slab)]/40 hover:bg-white"
                    >
                      {link.label} sold →
                    </a>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                <CompCapture
                  key={`${card.id}:${ov?.savedAt ?? 'empty'}`}
                  card={card}
                  override={ov}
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
