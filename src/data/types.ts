export type GradeLabel = 'CGC 10' | 'CGC Pristine'

/** Floor / break-even compare grade (default 9; lower for vintage). */
export type FloorGrade = 9 | 8 | 7 | 6

export type CardEdition = '1st' | 'unlimited' | 'shadowless' | 'other'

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
  /** 1st / unlimited / shadowless when known — improves eBay matching. */
  edition?: CardEdition
  rawPrice: number
  rawSource: string
  rawAsOf: string
  /**
   * Floor comps for break-even (default CGC 9).
   * When costs.floorGrade is lowered, pasted values still live here —
   * they represent that floor grade’s sold comps.
   */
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
  /**
   * Break-even compare grade (default 9).
   * Lower for vintage when a 9 floor is too strict — paste that grade’s sold comps.
   */
  floorGrade: FloorGrade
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
  /** Floor grade sold value (CGC floorGrade — stored on card.cgc9). */
  cgc9Value: number
  cgc9SaleCount: number
  /** Floor label used for this row (e.g. 9 or 8). */
  floorGrade: FloorGrade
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
  /** True when CGC floor / upside comps are missing — raw scan still useful via eBay links. */
  needsCgcComps: boolean
  /** Honest label: feed estimate vs localStorage paste override. */
  cgc9Source: CompSource
  upsideSource: CompSource
  hasManualOverride: boolean
}

/** One sold line in a multi-sale paste (for last-5-in-30 avg). */
export interface GradeSale {
  price: number
  /** ISO date YYYY-MM-DD when known */
  soldAt?: string
}

/** Manual eBay sold paste — persisted in localStorage per card id. */
export interface GradeOverride {
  /** Last / primary sale (backward compatible). */
  price: number
  /** ISO date YYYY-MM-DD when known */
  soldAt?: string
  /**
   * Optional multi-sale list. When present and length ≥ 1, these drive
   * compValue (avg last 5 in 30d). `price`/`soldAt` stay as the newest for UI.
   */
  sales?: GradeSale[]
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
