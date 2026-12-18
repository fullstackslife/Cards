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
  game: 'pokemon' | 'sports' | 'other'
  language: 'EN' | 'JP' | 'Other'
  rawPrice: number
  rawSource: string
  rawAsOf: string
  cgc10: SoldComp[]
  pristine: SoldComp[]
  notes?: string
}

export interface CostAssumptions {
  gradingFee: number
  shipping: number
  marketplaceFeePct: number
  minEdge: number
  minRoiPct: number
  minGradedSales: number
}

export interface PlayMetrics {
  card: CardPlay
  grade: GradeLabel
  gradedPrice: number
  gradedSaleCount: number
  lastSoldAt: string
  allInCost: number
  feesOnSale: number
  netProceeds: number
  edge: number
  roiPct: number
  isPlay: boolean
}
