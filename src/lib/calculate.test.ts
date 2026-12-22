import { describe, expect, it } from 'vitest'
import type { CardPlay, CostAssumptions, SoldComp } from '../data/types'
import {
  buildPlayboard,
  compValue,
  DEFAULT_COSTS,
  investmentFor,
  metricsFor,
} from './calculate'

const NOW = new Date('2026-03-20T00:00:00Z')

function comp(price: number, soldAt: string): SoldComp {
  return { price, soldAt, title: `sale ${price}` }
}

function card(overrides: Partial<CardPlay> = {}): CardPlay {
  return {
    id: 'tcg-1',
    name: 'Test Card',
    set: 'Test Set',
    number: '1/100',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 10,
    rawSource: 'test',
    rawAsOf: '2026-03-20',
    cgc9: [],
    cgc10: [],
    pristine: [],
    ...overrides,
  }
}

describe('compValue', () => {
  it('returns zero with no comps', () => {
    const result = compValue([], { now: NOW })
    expect(result).toEqual({ price: 0, saleCount: 0, lastSoldAt: '', sold: null })
  })

  it('averages the last 5 in-window sales when at least 5 exist', () => {
    const comps = [
      comp(10, '2026-03-19'),
      comp(20, '2026-03-18'),
      comp(30, '2026-03-17'),
      comp(40, '2026-03-16'),
      comp(50, '2026-03-15'),
      comp(999, '2026-01-01'),
    ]
    const result = compValue(comps, { now: NOW })
    expect(result.saleCount).toBe(5)
    expect(result.price).toBe(30)
    expect(result.lastSoldAt).toBe('2026-03-19')
  })

  it('uses only the last sale when fewer than 5 sales fall in the window', () => {
    const comps = [
      comp(20, '2026-03-18'),
      comp(30, '2026-03-17'),
      comp(999, '2026-01-01'),
    ]
    const result = compValue(comps, { now: NOW })
    expect(result.saleCount).toBe(1)
    expect(result.price).toBe(20)
    expect(result.lastSoldAt).toBe('2026-03-18')
  })
})

describe('investmentFor', () => {
  it('adds grading fee and shipping to raw price', () => {
    const costs: CostAssumptions = { ...DEFAULT_COSTS, gradingFee: 11, shipping: 4 }
    expect(investmentFor(card({ rawPrice: 10 }), costs)).toBe(25)
  })
})

describe('metricsFor', () => {
  const costs = DEFAULT_COSTS

  it('flags a play when floor covers investment and upside is at least 2x', () => {
    const c = card({
      rawPrice: 10,
      cgc9: [comp(25, '2026-03-15')],
      cgc10: [comp(50, '2026-03-15')],
    })
    const m = metricsFor(c, 'CGC 10', costs)
    expect(m.investment).toBe(21)
    expect(m.floorOk).toBe(true)
    expect(m.upsideMultiple).toBeCloseTo(50 / 21)
    expect(m.isPlay).toBe(true)
    expect(m.needsCgcComps).toBe(false)
  })

  it('does not flag a play when floor is below investment', () => {
    const c = card({
      rawPrice: 10,
      cgc9: [comp(15, '2026-03-15')],
      cgc10: [comp(80, '2026-03-15')],
    })
    const m = metricsFor(c, 'CGC 10', costs)
    expect(m.floorOk).toBe(false)
    expect(m.isPlay).toBe(false)
  })

  it('marks missing comps and does not flag a play', () => {
    const m = metricsFor(card(), 'CGC Pristine', costs)
    expect(m.needsCgcComps).toBe(true)
    expect(m.isPlay).toBe(false)
    expect(m.cgc9Source).toBe('missing')
    expect(m.upsideSource).toBe('missing')
  })

  it('subtracts marketplace fees from edge', () => {
    const feeCosts: CostAssumptions = { ...DEFAULT_COSTS, marketplaceFeePct: 10 }
    const c = card({
      rawPrice: 10,
      cgc9: [comp(25, '2026-03-15')],
      cgc10: [comp(50, '2026-03-15')],
    })
    const m = metricsFor(c, 'CGC 10', feeCosts)
    expect(m.feesOnSale).toBeCloseTo(5)
    expect(m.netProceeds).toBeCloseTo(45)
    expect(m.edge).toBeCloseTo(24)
  })
})

describe('buildPlayboard', () => {
  it('sorts plays first and cards that need comps last', () => {
    const play = card({
      id: 'play',
      rawPrice: 10,
      cgc9: [comp(25, '2026-03-15')],
      cgc10: [comp(50, '2026-03-15')],
    })
    const noPlay = card({
      id: 'no-play',
      rawPrice: 10,
      cgc9: [comp(25, '2026-03-15')],
      cgc10: [comp(25, '2026-03-15')],
    })
    const missing = card({ id: 'missing' })
    const rows = buildPlayboard([missing, noPlay, play], DEFAULT_COSTS, ['CGC 10'])
    expect(rows.map((r) => r.card.id)).toEqual(['play', 'no-play', 'missing'])
  })
})
