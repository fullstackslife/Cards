import type { CardPlay, CostAssumptions, GradeLabel, PlayMetrics, SoldComp } from '../data/types'

export const DEFAULT_COSTS: CostAssumptions = {
  gradingFee: 25,
  shipping: 18,
  marketplaceFeePct: 13.25,
  minEdge: 25,
  minRoiPct: 20,
  minGradedSales: 1,
}

function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid]
}

function compsForGrade(card: CardPlay, grade: GradeLabel): SoldComp[] {
  return grade === 'CGC 10' ? card.cgc10 : card.pristine
}

export function metricsFor(
  card: CardPlay,
  grade: GradeLabel,
  costs: CostAssumptions,
): PlayMetrics | null {
  const comps = compsForGrade(card, grade)
  if (comps.length === 0) return null

  const gradedPrice = median(comps.map((c) => c.price))
  const lastSoldAt = [...comps].sort((a, b) => b.soldAt.localeCompare(a.soldAt))[0].soldAt
  const allInCost = card.rawPrice + costs.gradingFee + costs.shipping
  const feesOnSale = gradedPrice * (costs.marketplaceFeePct / 100)
  const netProceeds = gradedPrice - feesOnSale
  const edge = netProceeds - allInCost
  const roiPct = allInCost > 0 ? (edge / allInCost) * 100 : 0
  const isPlay =
    comps.length >= costs.minGradedSales &&
    edge >= costs.minEdge &&
    roiPct >= costs.minRoiPct

  return {
    card,
    grade,
    gradedPrice,
    gradedSaleCount: comps.length,
    lastSoldAt,
    allInCost,
    feesOnSale,
    netProceeds,
    edge,
    roiPct,
    isPlay,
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
      const m = metricsFor(card, grade, costs)
      if (m) rows.push(m)
    }
  }
  return rows.sort((a, b) => b.edge - a.edge)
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
