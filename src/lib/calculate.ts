import type { CardPlay, CostAssumptions, GradeLabel, PlayMetrics, SoldComp } from '../data/types'

/**
 * Fanatics → CGC → auction defaults (Mark Cook).
 * Raw = TCGPlayer Near Mint. Graded = eBay last sold.
 * Investment = raw + gradingFee + shipping.
 * Floor: CGC 9 last sold ≥ investment.
 * Upside: CGC 10 / Pristine last sold ≥ minUpsideMultiple × investment.
 */
export const DEFAULT_COSTS: CostAssumptions = {
  gradingFee: 11,
  shipping: 0,
  marketplaceFeePct: 0,
  minUpsideMultiple: 2,
  minGradedSales: 1,
}

/** Most recent sold listing by date — Mark's "eBay last sold" rule. */
function lastSold(comps: SoldComp[]): SoldComp | null {
  if (comps.length === 0) return null
  return [...comps].sort((a, b) => b.soldAt.localeCompare(a.soldAt))[0]
}

function compsForGrade(card: CardPlay, grade: GradeLabel): SoldComp[] {
  return grade === 'CGC 10' ? card.cgc10 : card.pristine
}

export function investmentFor(card: CardPlay, costs: CostAssumptions): number {
  return card.rawPrice + costs.gradingFee + costs.shipping
}

export function metricsFor(
  card: CardPlay,
  grade: GradeLabel,
  costs: CostAssumptions,
): PlayMetrics {
  const comps = compsForGrade(card, grade)
  const upsideSold = lastSold(comps)
  const investment = investmentFor(card, costs)
  const cgc9Sold = lastSold(card.cgc9)
  const cgc9Value = cgc9Sold?.price ?? 0
  const cgc9SaleCount = card.cgc9.length
  const floorOk = cgc9Sold != null && cgc9Value >= investment
  const needsCgcComps = !upsideSold || !cgc9Sold

  const gradedPrice = upsideSold?.price ?? 0
  const lastSoldAt = upsideSold?.soldAt ?? ''
  const upsideMultiple =
    upsideSold && investment > 0 ? gradedPrice / investment : 0
  const feesOnSale = gradedPrice * (costs.marketplaceFeePct / 100)
  const netProceeds = gradedPrice - feesOnSale
  const edge = upsideSold ? netProceeds - investment : 0
  const roiPct = upsideSold && investment > 0 ? (edge / investment) * 100 : 0
  const isPlay =
    !needsCgcComps &&
    comps.length >= costs.minGradedSales &&
    floorOk &&
    upsideMultiple >= costs.minUpsideMultiple

  return {
    card,
    grade,
    gradedPrice,
    gradedSaleCount: comps.length,
    lastSoldAt,
    investment,
    cgc9Value,
    cgc9SaleCount,
    floorOk,
    upsideMultiple,
    feesOnSale,
    netProceeds,
    edge,
    roiPct,
    isPlay,
    needsCgcComps,
  }
}

export function buildPlayboard(
  cards: CardPlay[],
  costs: CostAssumptions,
  grades: GradeLabel[],
): PlayMetrics[] {
  const rows: PlayMetrics[] = []
  for (const card of cards) {
    for (const grade of grades) {
      rows.push(metricsFor(card, grade, costs))
    }
  }
  return rows.sort((a, b) => {
    if (a.isPlay !== b.isPlay) return a.isPlay ? -1 : 1
    if (a.needsCgcComps !== b.needsCgcComps) return a.needsCgcComps ? 1 : -1
    if (a.needsCgcComps && b.needsCgcComps) {
      return a.card.rawPrice - b.card.rawPrice
    }
    return b.upsideMultiple - a.upsideMultiple
  })
}

export function money(n: number): string {
  const abs = Math.abs(n)
  const formatted = abs.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: abs >= 100 ? 0 : 2,
  })
  return n < 0 ? `−${formatted}` : formatted
}

export function pct(n: number): string {
  const sign = n < 0 ? '−' : ''
  return `${sign}${Math.abs(n).toFixed(0)}%`
}

export function multiple(n: number): string {
  return `${n.toFixed(1)}×`
}
