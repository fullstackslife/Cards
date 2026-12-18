import type { CompOverride, CompOverridesMap, CompSource, PlayMetrics } from '../data/types'
import { displayCardTitle, tcgPlayerBuyUrl } from '../lib/cardIdentity'
import { floorGradeLabel, money, multiple, pct } from '../lib/calculate'
import { ebaySoldLinksForCard } from '../lib/ebaySearch'
import { CompCapture } from './CompCapture'

interface Props {
  rows: PlayMetrics[]
  playsOnly: boolean
  overrides: CompOverridesMap
  onSaveOverride: (cardId: string, patch: CompOverride) => void
  onClearOverride: (cardId: string) => void
}

function SourceBadge({ source }: { source: CompSource }) {
  if (source === 'missing') return null
  if (source === 'override') {
    return (
      <span className="ml-1 rounded bg-[var(--edge)]/30 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-[#6b5420]">
        Override
      </span>
    )
  }
  return (
    <span className="ml-1 rounded bg-[var(--slab)]/10 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-[var(--slab)]">
      Feed
    </span>
  )
}

export function PlayTable({
  rows,
  playsOnly,
  overrides,
  onSaveOverride,
  onClearOverride,
}: Props) {
  const visible = playsOnly ? rows.filter((r) => r.isPlay) : rows

  if (visible.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/40 px-6 py-16 text-center">
        <p className="display text-3xl text-[var(--slab)]">No plays match</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {playsOnly
            ? 'Turn off “Plays only” or use Check on eBay to paste CGC comps for cards in the band.'
            : 'Widen the raw NM band or clear the search.'}
        </p>
      </div>
    )
  }

  return (
    <div className="rise rise-delay-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-white/55 backdrop-blur-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              <th className="px-4 py-3 font-medium">Card</th>
              <th className="px-4 py-3 font-medium">Grade</th>
              <th className="px-4 py-3 font-medium">Raw market</th>
              <th className="px-4 py-3 font-medium">Investment</th>
              <th className="px-4 py-3 font-medium">Floor</th>
              <th className="px-4 py-3 font-medium">Upside*</th>
              <th className="px-4 py-3 font-medium">Upside</th>
              <th className="px-4 py-3 font-medium">Edge</th>
              <th className="px-4 py-3 font-medium">Verify / paste</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => {
              const links = ebaySoldLinksForCard(row.card, row.floorGrade)
              const buyUrl = tcgPlayerBuyUrl(row.card)
              const title = displayCardTitle(row.card)
              const gradeLink =
                row.grade === 'CGC Pristine' ? links.pristine : links.cgc10
              const floorLabel = floorGradeLabel(row.floorGrade)
              return (
                <tr
                  key={`${row.card.id}-${row.grade}`}
                  className={`border-b border-[var(--line)] transition-colors hover:bg-[var(--slab)]/[0.04] ${
                    row.isPlay
                      ? 'bg-[var(--edge)]/[0.08]'
                      : row.needsCgcComps
                        ? 'bg-white/30'
                        : ''
                  }`}
                  style={{ animationDelay: `${0.03 * i}s` }}
                >
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-medium text-[var(--ink)]">
                      {title}{' '}
                      <span className="text-[var(--muted)]">#{row.card.number}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--muted)]">
                      {row.card.game === 'one_piece' ? 'One Piece · ' : ''}
                      {row.card.set}
                      {row.card.edition ? ` · ${row.card.edition}` : ''}
                      {row.card.language !== 'EN' ? ` · ${row.card.language}` : ''}
                    </div>
                    {row.needsCgcComps && (
                      <div className="mt-1 text-[11px] font-medium text-[#6b5420]">
                        Needs CGC comps
                      </div>
                    )}
                    {row.hasManualOverride && (
                      <div className="mt-1 text-[11px] font-medium text-[var(--slab)]">
                        Manual override on file
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${
                        row.grade === 'CGC Pristine'
                          ? 'bg-[var(--edge)]/20 text-[#6b5420]'
                          : 'bg-[var(--slab)]/10 text-[var(--slab)]'
                      }`}
                    >
                      {row.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="tabular-nums">{money(row.card.rawPrice)}</div>
                    <div className="max-w-[9rem] text-[11px] leading-snug text-[var(--muted)]">
                      {row.card.rawSource}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top tabular-nums text-[var(--muted)]">
                    {money(row.investment)}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    {row.cgc9SaleCount === 0 ? (
                      <div>
                        <span className="text-xs text-[#6b5420]">Needs {floorLabel}</span>
                        <div>
                          <a
                            className="text-[11px] font-medium text-[var(--slab)] underline-offset-2 hover:underline"
                            href={links.cgc9.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Check eBay →
                          </a>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="tabular-nums">
                          {money(row.cgc9Value)}
                          <SourceBadge source={row.cgc9Source} />
                        </div>
                        <div
                          className={`text-[11px] font-medium ${
                            row.floorOk ? 'text-[var(--slab)]' : 'text-[var(--danger)]'
                          }`}
                        >
                          {row.floorOk ? 'Floor OK' : 'Below investment'}
                        </div>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top tabular-nums">
                    {row.gradedSaleCount === 0 ? (
                      <span className="text-xs text-[#6b5420]">Needs comps</span>
                    ) : (
                      <>
                        <div>
                          {money(row.gradedPrice)}
                          <SourceBadge source={row.upsideSource} />
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">
                          {row.lastSoldAt || 'estimate'}
                        </div>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    {row.gradedSaleCount === 0 ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <>
                        <span
                          className={`tabular-nums font-semibold ${
                            row.upsideMultiple >= 2
                              ? 'text-[var(--slab)]'
                              : 'text-[var(--muted)]'
                          }`}
                        >
                          {multiple(row.upsideMultiple)}
                        </span>
                        {row.isPlay && (
                          <span className="ml-2 inline-flex rounded-sm bg-[var(--edge)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
                            Play
                          </span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    {row.gradedSaleCount === 0 ? (
                      <span className="text-[var(--muted)]">—</span>
                    ) : (
                      <>
                        <div
                          className={`tabular-nums font-medium ${
                            row.edge >= 0 ? 'text-[var(--slab)]' : 'text-[var(--danger)]'
                          }`}
                        >
                          {money(row.edge)}
                        </div>
                        <div className="text-[11px] text-[var(--muted)]">
                          {pct(row.roiPct)} ROI
                        </div>
                      </>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="flex flex-col gap-1">
                      {buyUrl ? (
                        <a
                          className="text-xs font-semibold text-[var(--slab)] underline-offset-2 hover:underline"
                          href={buyUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Buy raw →
                        </a>
                      ) : null}
                      <a
                        className="text-xs font-medium text-[var(--slab)] underline-offset-2 hover:underline"
                        href={gradeLink.url}
                        target="_blank"
                        rel="noreferrer"
                        title={gradeLink.query}
                      >
                        {row.grade} sold →
                      </a>
                      <a
                        className="text-[11px] text-[var(--muted)] underline-offset-2 hover:underline"
                        href={links.cgc9.url}
                        target="_blank"
                        rel="noreferrer"
                        title={links.cgc9.query}
                      >
                        {floorLabel} →
                      </a>
                      <CompCapture
                        key={`${row.card.id}:${overrides[row.card.id]?.savedAt ?? 'empty'}:${row.floorGrade}`}
                        compact
                        card={row.card}
                        floorGrade={row.floorGrade}
                        override={overrides[row.card.id]}
                        onSave={(patch) => onSaveOverride(row.card.id, patch)}
                        onClear={() => onClearOverride(row.card.id)}
                      />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-[var(--line)] px-4 py-3 text-xs text-[var(--muted)]">
        *Upside / floor: <strong className="font-medium text-[var(--ink)]">Override</strong> = your
        eBay paste (this browser); <strong className="font-medium text-[var(--ink)]">Feed</strong> =
        plays.json (often empty without a paid graded source). Play = floor grade ≥ investment and
        upside ≥ min multiple × investment. Lower floor grade under Costs for vintage.
      </p>
    </div>
  )
}
