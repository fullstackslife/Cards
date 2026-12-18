import type { PlayMetrics } from '../data/types'
import { money, multiple, pct } from '../lib/calculate'
import { ebaySoldSearchUrl, queryForCard } from '../lib/ebaySearch'

interface Props {
  rows: PlayMetrics[]
  playsOnly: boolean
}

export function PlayTable({ rows, playsOnly }: Props) {
  const visible = playsOnly ? rows.filter((r) => r.isPlay) : rows

  if (visible.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/40 px-6 py-16 text-center">
        <p className="display text-3xl text-[var(--slab)]">No plays match</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Loosen min upside multiple, confirm CGC 9 floor comps, or clear “plays only.”
        </p>
      </div>
    )
  }

  return (
    <div className="rise rise-delay-3 overflow-hidden rounded-2xl border border-[var(--line)] bg-white/55 backdrop-blur-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              <th className="px-4 py-3 font-medium">Card</th>
              <th className="px-4 py-3 font-medium">Grade</th>
              <th className="px-4 py-3 font-medium">TCG NM</th>
              <th className="px-4 py-3 font-medium">Investment</th>
              <th className="px-4 py-3 font-medium">CGC 9 last sold</th>
              <th className="px-4 py-3 font-medium">Upside last sold*</th>
              <th className="px-4 py-3 font-medium">Upside</th>
              <th className="px-4 py-3 font-medium">Edge</th>
              <th className="px-4 py-3 font-medium">Verify</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => {
              const q = queryForCard(
                row.card.name,
                row.card.set,
                row.card.number,
                row.grade,
              )
              return (
                <tr
                  key={`${row.card.id}-${row.grade}`}
                  className={`border-b border-[var(--line)] transition-colors hover:bg-[var(--slab)]/[0.04] ${
                    row.isPlay ? 'bg-[var(--edge)]/[0.08]' : ''
                  }`}
                  style={{ animationDelay: `${0.03 * i}s` }}
                >
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[var(--ink)]">
                      {row.card.name}{' '}
                      <span className="text-[var(--muted)]">#{row.card.number}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--muted)]">
                      {row.card.set}
                      {row.card.language !== 'EN' ? ` · ${row.card.language}` : ''}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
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
                  <td className="px-4 py-3.5">
                    <div className="tabular-nums">{money(row.card.rawPrice)}</div>
                    <div className="text-[11px] text-[var(--muted)]">Near Mint</div>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-[var(--muted)]">
                    {money(row.investment)}
                  </td>
                  <td className="px-4 py-3.5">
                    {row.cgc9SaleCount === 0 ? (
                      <span className="text-xs text-[var(--danger)]">No CGC 9 comps</span>
                    ) : (
                      <>
                        <div className="tabular-nums">{money(row.cgc9Value)}</div>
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
                  <td className="px-4 py-3.5 tabular-nums">
                    <div>{money(row.gradedPrice)}</div>
                    <div className="text-[11px] text-[var(--muted)]">
                      eBay · {row.lastSoldAt}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`tabular-nums font-semibold ${
                        row.upsideMultiple >= 2 ? 'text-[var(--slab)]' : 'text-[var(--muted)]'
                      }`}
                    >
                      {multiple(row.upsideMultiple)}
                    </span>
                    {row.isPlay && (
                      <span className="ml-2 inline-flex rounded-sm bg-[var(--edge)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink)]">
                        Play
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div
                      className={`tabular-nums font-medium ${
                        row.edge >= 0 ? 'text-[var(--slab)]' : 'text-[var(--danger)]'
                      }`}
                    >
                      {money(row.edge)}
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">{pct(row.roiPct)} ROI</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <a
                      className="text-xs font-medium text-[var(--slab)] underline-offset-2 hover:underline"
                      href={ebaySoldSearchUrl(q)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      eBay sold →
                    </a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-[var(--line)] px-4 py-3 text-xs text-[var(--muted)]">
        *Upside uses the most recent eBay sold comp (last sold), not a median. Play = CGC 9 last sold
        ≥ investment and upside last sold ≥ min upside × investment. Edge/ROI are informational
        after optional auction fees.
      </p>
    </div>
  )
}
