export type GradeLabel = 'CGC 10' | 'CGC Pristine'

export interface SoldComp {
  price: number
  soldAt: string
  title: string
  url?: string
}

export interface CardPlay {
  id: string
  name: string
  set: string
  number: string
  game: 'pokemon' | 'one_piece' | 'sports' | 'other'
  language: 'EN' | 'JP' | 'Other'
  rawPrice: number
  rawSource: string
  rawAsOf: string
  /** Floor comps — CGC 9 eBay last sold must cover investment. */
  cgc9: SoldComp[]
  cgc10: SoldComp[]
  pristine: SoldComp[]
  notes?: string
  /** TCGPlayer product id for a working buy link. */
  tcgPlayerProductId?: number
  tcgPlayerUrl?: string
  rarity?: string
}

export interface RawPriceRange {
  min: number
  max: number
}

export interface CostAssumptions {
  /** Per-card CGC grading via Fanatics (default $11). */
  gradingFee: number
  /** Extra shipping; Fanatics auction path often $0 — editable. */
  shipping: number
  /**
   * Auction / marketplace fee % after grade (Fanatics).
   * Default 0 — set your real take-rate; we do not invent one.
   */
  marketplaceFeePct: number
  /** Graded 10/Pristine last sold must be ≥ this × investment (default 2). */
  minUpsideMultiple: number
  minGradedSales: number
}

export type CompSource = 'feed' | 'override' | 'missing'

export interface PlayMetrics {
  card: CardPlay
  grade: GradeLabel
  gradedPrice: number
  gradedSaleCount: number
  lastSoldAt: string
  /** raw + grading fee + shipping */
  investment: number
  cgc9Value: number
  cgc9SaleCount: number
  /** cgc9Value >= investment */
  floorOk: boolean
  /** gradedPrice / investment */
  upsideMultiple: number
  feesOnSale: number
  netProceeds: number
  /** netProceeds − investment (informational) */
  edge: number
  roiPct: number
  /** floorOk AND upsideMultiple >= minUpsideMultiple (and enough comps) */
  isPlay: boolean
  /** True when CGC 9 / upside comps are missing — raw scan still useful via eBay links. */
  needsCgcComps: boolean
  /** Honest label: feed estimate vs localStorage paste override. */
  cgc9Source: CompSource
  upsideSource: CompSource
  hasManualOverride: boolean
}

/** Manual eBay last-sold paste — persisted in localStorage per card id. */
export interface GradeOverride {
  price: number
  /** ISO date YYYY-MM-DD when known */
  soldAt?: string
}

export interface CompOverride {
  cgc9?: GradeOverride
  cgc10?: GradeOverride
  pristine?: GradeOverride
  savedAt?: string
}

export type CompOverridesMap = Record<string, CompOverride>

export interface PlaysFeedMeta {
  updatedAt?: string
  sourceLabel: string
  mode: 'sample' | 'live'
}

export type ViewMode = 'all' | 'candidates' | 'plays'
