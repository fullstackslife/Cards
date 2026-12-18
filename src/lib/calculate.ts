import type {
  CardPlay,
  CompOverride,
  CompOverridesMap,
  CompSource,
  CostAssumptions,
  GradeLabel,
  PlayMetrics,
  SoldComp,
} from '../data/types'
import { hasAnyOverride } from './compOverrides'

/**
 * Fanatics → CGC → auction defaults (Mark Cook).
 * Raw = TCGPlayer market (NM intent). Graded = eBay sold comps.
 * Investment = raw + gradingFee + shipping (all daily-editable).
 * Floor: CGC 9 value ≥ investment.
 * Upside: CGC 10 / Pristine value ≥ minUpsideMultiple × investment.
 * Comp value: avg of last 5 sales in 30 days; else last sale only.
 * See docs/v1-product-decisions.md.
 */
export const DEFAULT_COSTS: CostAssumptions = {
  gradingFee: 11,
  shipping: 0,
  marketplaceFeePct: 0,
  minUpsideMultiple: 2,
  minGradedSales: 1,
  floorGrade: 9,
}

export const FLOOR_GRADE_OPTIONS = [9, 8, 7, 6] as const

export function floorGradeLabel(grade: CostAssumptions['floorGrade']): string {
  return `CGC ${grade}`
}

/** Comp window / average — locked in docs/v1-product-decisions.md */
export const COMPS_WINDOW_DAYS = 30
export const COMPS_AVG_SALE_COUNT = 5

function daysAgoIso(days: number, now = new Date()): string {
  const d = new Date(now)
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

/**
 * Graded value for floor/upside: average of up to last N sales inside the
 * window; if fewer than N in-window sales, fall back to last sale only.
 */
export function compValue(
  comps: SoldComp[],
  opts?: { windowDays?: number; avgCount?: number; now?: Date },
): { price: number; saleCount: number; lastSoldAt: string; sold: SoldComp | null } {
  const windowDays = opts?.windowDays ?? COMPS_WINDOW_DAYS
  const avgCount = opts?.avgCount ?? COMPS_AVG_SALE_COUNT
  const cutoff = daysAgoIso(windowDays, opts?.now)
  const sorted = [...comps].sort((a, b) => b.soldAt.localeCompare(a.soldAt))
  const recent = sorted.filter((c) => c.soldAt.slice(0, 10) >= cutoff)
  const last = sorted[0] ?? null

  if (recent.length >= avgCount) {
    const sample = recent.slice(0, avgCount)
    const price = sample.reduce((sum, c) => sum + c.price, 0) / sample.length
    return {
      price,
      saleCount: sample.length,
      lastSoldAt: sample[0]?.soldAt ?? '',
      sold: sample[0] ?? null,
    }
  }

  if (!last) {
    return { price: 0, saleCount: 0, lastSoldAt: '', sold: null }
  }
  return {
    price: last.price,
    saleCount: 1,
    lastSoldAt: last.soldAt,
    sold: last,
  }
}

function compsForGrade(card: CardPlay, grade: GradeLabel): SoldComp[] {
  return grade === 'CGC 10' ? card.cgc10 : card.pristine
}

function sourceFor(
  hasValue: boolean,
  fromOverride: boolean,
): CompSource {
  if (!hasValue) return 'missing'
  return fromOverride ? 'override' : 'feed'
}

export function investmentFor(card: CardPlay, costs: CostAssumptions): number {
  return card.rawPrice + costs.gradingFee + costs.shipping
}

export function metricsFor(
  card: CardPlay,
  grade: GradeLabel,
  costs: CostAssumptions,
  override?: CompOverride,
): PlayMetrics {
  const comps = compsForGrade(card, grade)
  const upside = compValue(comps)
  const investment = investmentFor(card, costs)
  // card.cgc9 holds floor-grade comps (CGC 9 by default; lower when Mark dials vintage).
  const floor = compValue(card.cgc9)
  const cgc9Value = floor.price
  const cgc9SaleCount = floor.saleCount
  const floorOk = floor.sold != null && cgc9Value >= investment
  const needsCgcComps = !upside.sold || !floor.sold

  const gradedPrice = upside.price
  const lastSoldAt = upside.lastSoldAt
  const upsideMultiple =
    upside.sold && investment > 0 ? gradedPrice / investment : 0
  const feesOnSale = gradedPrice * (costs.marketplaceFeePct / 100)
  const netProceeds = gradedPrice - feesOnSale
  const edge = upside.sold ? netProceeds - investment : 0
  const roiPct = upside.sold && investment > 0 ? (edge / investment) * 100 : 0
  // Prefer saleCount from averaged comps when multi-sale paste is present.
  const upsideSaleCount = Math.max(upside.saleCount, comps.length)
  const isPlay =
    !needsCgcComps &&
    upsideSaleCount >= costs.minGradedSales &&
    floorOk &&
    upsideMultiple >= costs.minUpsideMultiple

  const cgc9FromOverride = Boolean(override?.cgc9 && override.cgc9.price > 0)
  const upsideFromOverride =
    grade === 'CGC 10'
      ? Boolean(override?.cgc10 && override.cgc10.price > 0)
      : Boolean(override?.pristine && override.pristine.price > 0)

  return {
    card,
    grade,
    gradedPrice,
    gradedSaleCount: upside.saleCount,
    lastSoldAt,
    investment,
    cgc9Value,
    cgc9SaleCount,
    floorGrade: costs.floorGrade ?? 9,
    floorOk,
    upsideMultiple,
    feesOnSale,
    netProceeds,
    edge,
    roiPct,
    isPlay,
    needsCgcComps,
    cgc9Source: sourceFor(floor.sold != null, cgc9FromOverride),
    upsideSource: sourceFor(upside.sold != null, upsideFromOverride),
    hasManualOverride: hasAnyOverride(override),
  }
}

export function buildPlayboard(
  cards: CardPlay[],
  costs: CostAssumptions,
  grades: GradeLabel[],
  overrides: CompOverridesMap = {},
): PlayMetrics[] {
  const rows: PlayMetrics[] = []
  for (const card of cards) {
    const override = overrides[card.id]
    for (const grade of grades) {
      rows.push(metricsFor(card, grade, costs, override))
    }
  }
  return rows.sort((a, b) => {
    if (a.isPlay !== b.isPlay) return a.isPlay ? -1 : 1
    if (a.needsCgcComps !== b.needsCgcComps) return a.needsCgcComps ? 1 : -1
    if (a.needsCgcComps && b.needsCgcComps) {
      // Candidate queue: cheapest investment / raw first
      return a.investment - b.investment || a.card.rawPrice - b.card.rawPrice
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
