import type { CardPlay } from './types'

/**
 * DEMO ONLY — fake comps for offline UI checks when plays.json is missing.
 * Never treat these as Mark’s buy list; live Pages must ship public/data/plays.json.
 */
export const SAMPLE_AS_OF = '2026-03-17'
export const DATA_MODE: 'sample' | 'live' = 'sample'

/** Illustrative numbers only — not real eBay last sold. */
export const samplePlays: CardPlay[] = [
  {
    id: 'sv5-215',
    name: 'Iron Valiant ex',
    set: 'Paradox Rift',
    number: '246/182',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 5,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 18, soldAt: '2026-03-14', title: 'DEMO Iron Valiant ex SIR CGC 9' },
      { price: 16, soldAt: '2026-03-06', title: 'DEMO Paradox Rift Iron Valiant CGC 9' },
    ],
    cgc10: [
      { price: 38, soldAt: '2026-03-15', title: 'DEMO Iron Valiant ex SIR CGC 10' },
      { price: 35, soldAt: '2026-03-08', title: 'DEMO Paradox Rift Iron Valiant CGC 10' },
    ],
    pristine: [
      { price: 70, soldAt: '2026-03-10', title: 'DEMO Iron Valiant ex CGC Pristine' },
    ],
    notes: 'DEMO ONLY — not a real play',
  },
  {
    id: 'sv7-167',
    name: 'Lacey',
    set: 'Stellar Crown',
    number: '172/142',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 8,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 22, soldAt: '2026-03-12', title: 'Lacey SIR CGC 9 Stellar Crown' },
      { price: 20, soldAt: '2026-03-04', title: 'Lacey 172 CGC 9' },
    ],
    cgc10: [
      { price: 48, soldAt: '2026-03-13', title: 'Lacey SIR CGC 10 Stellar Crown' },
      { price: 45, soldAt: '2026-03-06', title: 'Lacey 172 CGC 10' },
    ],
    pristine: [
      { price: 95, soldAt: '2026-03-08', title: 'Lacey CGC Pristine 10' },
    ],
  },
  {
    id: 'sv8-alt-cheap',
    name: 'Seismic Toss',
    set: 'Surging Sparks',
    number: '170/191',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 4,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 14, soldAt: '2026-03-11', title: 'Seismic Toss IR CGC 9' },
      { price: 15, soldAt: '2026-03-02', title: 'Surging Sparks Seismic Toss CGC 9' },
    ],
    cgc10: [
      { price: 32, soldAt: '2026-03-14', title: 'Seismic Toss IR CGC 10' },
      { price: 30, soldAt: '2026-03-05', title: 'Seismic Toss 170 CGC 10' },
    ],
    pristine: [
      { price: 58, soldAt: '2026-03-09', title: 'Seismic Toss CGC Pristine' },
    ],
  },
  {
    id: 'sv3-199',
    name: 'Charizard ex',
    set: 'Obsidian Flames',
    number: '199/197',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 42,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 55, soldAt: '2026-03-12', title: 'Charizard ex 199 CGC 9' },
      { price: 52, soldAt: '2026-03-04', title: 'Obsidian Flames Charizard ex CGC 9' },
    ],
    cgc10: [
      { price: 95, soldAt: '2026-03-16', title: 'Charizard ex 199 CGC 10' },
      { price: 88, soldAt: '2026-03-10', title: 'Obsidian Flames Charizard ex CGC 10' },
    ],
    pristine: [
      { price: 165, soldAt: '2026-03-13', title: 'Charizard ex SIR CGC Pristine 10' },
      { price: 150, soldAt: '2026-03-01', title: 'CGC Pristine Charizard ex 199/197' },
    ],
  },
  {
    id: 'sv6-161',
    name: 'Latias ex',
    set: 'Twilight Masquerade',
    number: '217/167',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 18,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 32, soldAt: '2026-03-10', title: 'Latias ex 217 CGC 9' },
      { price: 30, soldAt: '2026-03-01', title: 'Twilight Masquerade Latias ex CGC 9' },
    ],
    cgc10: [
      { price: 72, soldAt: '2026-03-14', title: 'Latias ex 217 CGC 10' },
      { price: 68, soldAt: '2026-03-09', title: 'Twilight Masquerade Latias ex CGC 10' },
      { price: 75, soldAt: '2026-03-03', title: 'Latias ex SIR CGC Gem Mint 10' },
    ],
    pristine: [
      { price: 130, soldAt: '2026-03-11', title: 'Latias ex CGC Pristine 10' },
    ],
  },
  {
    id: 'sv8-238',
    name: 'Pikachu ex',
    set: 'Surging Sparks',
    number: '238/191',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 78,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 95, soldAt: '2026-03-13', title: 'Pikachu ex 238 CGC 9 Surging Sparks' },
      { price: 90, soldAt: '2026-03-04', title: 'CGC 9 Pikachu ex SIR' },
    ],
    cgc10: [
      { price: 185, soldAt: '2026-03-15', title: 'Pikachu ex 238 CGC 10 Surging Sparks' },
      { price: 175, soldAt: '2026-03-12', title: 'CGC 10 Pikachu ex SIR Surging Sparks' },
      { price: 190, soldAt: '2026-03-08', title: 'Pikachu ex #238 CGC Gem Mint 10' },
    ],
    pristine: [
      { price: 310, soldAt: '2026-03-14', title: 'Pikachu ex 238 CGC Pristine 10' },
      { price: 295, soldAt: '2026-03-05', title: 'Surging Sparks Pikachu ex CGC Pristine' },
    ],
  },
  {
    id: 'pal-271',
    name: 'Iono',
    set: 'Paldea Evolved',
    number: '254/193',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 12,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 28, soldAt: '2026-03-12', title: 'Iono SIR 254 CGC 9' },
      { price: 25, soldAt: '2026-03-03', title: 'Paldea Evolved Iono CGC 9' },
    ],
    cgc10: [
      { price: 58, soldAt: '2026-03-16', title: 'Iono SIR 254 CGC 10' },
      { price: 55, soldAt: '2026-03-11', title: 'Paldea Evolved Iono CGC 10' },
      { price: 62, soldAt: '2026-03-04', title: 'Iono Special Illustration Rare CGC 10' },
    ],
    pristine: [
      { price: 110, soldAt: '2026-03-10', title: 'Iono SIR CGC Pristine 10' },
      { price: 100, soldAt: '2026-03-02', title: 'CGC Pristine Iono 254/193' },
    ],
  },
  {
    id: 'floor-fail',
    name: 'Grafaiai',
    set: 'Paldea Evolved',
    number: '210/193',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 22,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 24, soldAt: '2026-03-10', title: 'Grafaiai IR CGC 9' },
      { price: 22, soldAt: '2026-03-01', title: 'Paldea Evolved Grafaiai CGC 9' },
    ],
    cgc10: [
      { price: 80, soldAt: '2026-03-14', title: 'Grafaiai IR CGC 10' },
      { price: 75, soldAt: '2026-03-07', title: 'Grafaiai 210 CGC 10' },
    ],
    pristine: [
      { price: 140, soldAt: '2026-03-08', title: 'Grafaiai CGC Pristine' },
    ],
    notes: 'Fails floor: CGC 9 (~$23) < investment ($22+$11=$33) despite 10 upside',
  },
  {
    id: 'mew-193',
    name: 'Mew ex',
    set: '151',
    number: '193/165',
    game: 'pokemon',
    language: 'EN',
    rawPrice: 95,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 110, soldAt: '2026-03-11', title: 'Mew ex 193 CGC 9 Pokemon 151' },
      { price: 105, soldAt: '2026-03-02', title: '151 Mew ex SIR CGC 9' },
    ],
    cgc10: [
      { price: 165, soldAt: '2026-03-15', title: 'Mew ex 193 CGC 10 Pokemon 151' },
      { price: 158, soldAt: '2026-03-07', title: '151 Mew ex SIR CGC 10' },
    ],
    pristine: [
      { price: 275, soldAt: '2026-03-12', title: 'Mew ex 193 CGC Pristine' },
      { price: 260, soldAt: '2026-02-28', title: 'Pokemon 151 Mew ex CGC Pristine 10' },
    ],
    notes: 'CGC 10 upside thin vs 2× investment; Pristine may still clear',
  },
  {
    id: 'jp-sv8a-220',
    name: 'Pikachu',
    set: 'Terastal Festival ex',
    number: '220/187',
    game: 'pokemon',
    language: 'JP',
    rawPrice: 15,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 28, soldAt: '2026-03-12', title: 'JP Pikachu SAR CGC 9' },
      { price: 26, soldAt: '2026-03-04', title: 'Pikachu 220/187 Japanese CGC 9' },
    ],
    cgc10: [
      { price: 65, soldAt: '2026-03-14', title: 'JP Pikachu SAR CGC 10 Terastal Festival' },
      { price: 60, soldAt: '2026-03-07', title: 'Pikachu 220/187 Japanese CGC 10' },
    ],
    pristine: [
      { price: 120, soldAt: '2026-03-11', title: 'JP Pikachu SAR CGC Pristine 10' },
      { price: 110, soldAt: '2026-03-03', title: 'Terastal Festival Pikachu CGC Pristine' },
    ],
  },
  {
    id: 'op-demo-luffy',
    name: 'Monkey.D.Luffy',
    set: 'Romance Dawn',
    number: 'OP01-003',
    game: 'one_piece',
    language: 'EN',
    rawPrice: 12,
    rawSource: 'DEMO — not live TCGPlayer',
    rawAsOf: SAMPLE_AS_OF,
    cgc9: [
      { price: 28, soldAt: '2026-03-12', title: 'DEMO Luffy OP01-003 CGC 9' },
      { price: 25, soldAt: '2026-03-05', title: 'DEMO Romance Dawn Luffy CGC 9' },
    ],
    cgc10: [
      { price: 55, soldAt: '2026-03-14', title: 'DEMO Luffy OP01-003 CGC 10' },
      { price: 52, soldAt: '2026-03-08', title: 'DEMO One Piece Luffy CGC 10' },
    ],
    pristine: [
      { price: 95, soldAt: '2026-03-10', title: 'DEMO Luffy CGC Pristine' },
    ],
    notes: 'DEMO One Piece — verify live feed for real OP comps',
  },
]
