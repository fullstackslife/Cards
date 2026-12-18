#!/usr/bin/env node
/**
 * Build public/data/plays.json from free price sources.
 *
 * Primary (always): TCGCSV — TCGPlayer-derived market prices (daily sync).
 * Optional: JUSTTCG_API_KEY — CGC graded market estimates (sales-based, not eBay last sold).
 *
 * Usage: node scripts/build-plays-feed.mjs
 * Env:
 *   RAW_MIN / RAW_MAX — default band for feed universe (3–80)
 *   MAX_PLAYS — cap feed size (default 400)
 *   JUSTTCG_API_KEY — optional GitHub Actions secret for graded estimates
 */

import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_FILE = path.join(ROOT, 'public/data/plays.json')

const UA = 'SlabEdge/1.0 (+https://github.com/fullstackslife/Cards; grading-plays scanner)'
const BASE = 'https://tcgcsv.com/tcgplayer'
const POKEMON_CATEGORY = 3
const SLEEP_MS = 120

const RAW_MIN = Number(process.env.RAW_MIN ?? 3)
const RAW_MAX = Number(process.env.RAW_MAX ?? 80)
const MAX_PLAYS = Number(process.env.MAX_PLAYS ?? 400)
const JUSTTCG_KEY = process.env.JUSTTCG_API_KEY?.trim() || ''
const JUSTTCG_ENRICH_CAP = Number(process.env.JUSTTCG_ENRICH_CAP ?? 80)

// EN + JA are in-scope for v1 (docs/v1-product-decisions.md). Skip other languages + sealed/non-singles.
const GROUP_SKIP =
  /china|chinese|korean|codes|code card|booster box|elite trainer|collection box|\btin\b|blister|bundle|case|display|build.?battle|trainer toolkit|league|premier ball|\bupc\b|premium collection|sleeved|gift|advent|calendar|world championships|\bdeck\b|theme deck|battle deck|starter|ex trainer kit|pop series|miscellaneous|first partner|mcdonald|player placement|classic collection|promo|energies|southeast asia|battle academy|my first battle/i

const RARITY_SCORE = {
  'Special Illustration Rare': 100,
  'Illustration Rare': 90,
  'Hyper Rare': 85,
  'Secret Rare': 80,
  'Ultra Rare': 70,
  'Double Rare': 55,
  'Rare Holofoil': 45,
  'Rare Holo': 45,
  Rare: 35,
  'ACE SPEC Rare': 75,
  'Amazing Rare': 65,
  'Radiant Rare': 60,
  'Shiny Rare': 70,
  'Shiny Ultra Rare': 80,
  Promo: 40,
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function fetchJson(url, { headers = {}, retries = 3 } = {}) {
  let lastErr
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json', ...headers },
      })
      if (res.status === 429 || res.status >= 500) {
        await sleep(500 * (i + 1))
        continue
      }
      if (!res.ok) {
        const body = await res.text().catch(() => '')
        throw new Error(`HTTP ${res.status} ${url} ${body.slice(0, 200)}`)
      }
      return await res.json()
    } catch (err) {
      lastErr = err
      await sleep(300 * (i + 1))
    }
  }
  throw lastErr
}

function extMap(product) {
  const map = {}
  for (const e of product.extendedData ?? []) {
    map[e.name] = e.value
  }
  return map
}

function isSingleCard(product) {
  const ext = extMap(product)
  return Boolean(ext.Number && ext.Rarity)
}

function cardNumber(ext) {
  const n = String(ext.Number ?? '').trim()
  return n || '?'
}

function rarityScore(rarity) {
  if (!rarity) return 10
  if (RARITY_SCORE[rarity] != null) return RARITY_SCORE[rarity]
  const lower = rarity.toLowerCase()
  if (lower.includes('illustration')) return 88
  if (lower.includes('secret') || lower.includes('hyper')) return 80
  if (lower.includes('ultra')) return 70
  if (lower.includes('holo')) return 45
  return 20
}

/** Prefer Holofoil market, then Normal, then Reverse — TCGCSV market ≈ NM for modern. */
function pickMarketPrice(priceRows) {
  if (!priceRows?.length) return null
  const bySubtype = Object.fromEntries(priceRows.map((p) => [p.subTypeName, p]))
  for (const key of ['Holofoil', 'Normal', 'Reverse Holofoil']) {
    const row = bySubtype[key]
    const market = row?.marketPrice
    if (typeof market === 'number' && market > 0) {
      return { market, subType: key, low: row.lowPrice, mid: row.midPrice }
    }
  }
  for (const row of priceRows) {
    if (typeof row.marketPrice === 'number' && row.marketPrice > 0) {
      return {
        market: row.marketPrice,
        subType: row.subTypeName,
        low: row.lowPrice,
        mid: row.midPrice,
      }
    }
  }
  return null
}

function isJapaneseGroup(name) {
  return /japanese|\bjap\b|\bjp\b/i.test(name)
}

function selectGroups(groups) {
  // Product policy: all eras (docs/v1-product-decisions.md). Feed still prefers
  // recent groups so TCGCSV Action stays within time/size caps — override with
  // FEED_PUBLISHED_SINCE=1900-01-01 to pull vintage too.
  const since = process.env.FEED_PUBLISHED_SINCE ?? '2023-01-01'
  return groups
    .filter((g) => {
      if (GROUP_SKIP.test(g.name)) return false
      const published = g.publishedOn?.slice(0, 10) ?? ''
      return !published || published >= since
    })
    .sort((a, b) => (b.publishedOn ?? '').localeCompare(a.publishedOn ?? ''))
}

async function loadTcgcsvUniverse() {
  const lastUpdated = (await fetch(BASE.replace('/tcgplayer', '') + '/last-updated.txt', {
    headers: { 'User-Agent': UA },
  }).then((r) => r.text())).trim()

  console.log(`TCGCSV last-updated: ${lastUpdated}`)

  const groupsPayload = await fetchJson(`${BASE}/${POKEMON_CATEGORY}/groups`)
  const groups = selectGroups(groupsPayload.results ?? [])
  console.log(
    `Selected ${groups.length} EN/JA groups since ${process.env.FEED_PUBLISHED_SINCE ?? '2023-01-01'} (of ${groupsPayload.totalItems})`,
  )

  const candidates = []
  const asOf = new Date().toISOString().slice(0, 10)

  for (let i = 0; i < groups.length; i++) {
    const group = groups[i]
    process.stdout.write(`  [${i + 1}/${groups.length}] ${group.name}… `)
    await sleep(SLEEP_MS)
    const [productsPayload, pricesPayload] = await Promise.all([
      fetchJson(`${BASE}/${POKEMON_CATEGORY}/${group.groupId}/products`),
      fetchJson(`${BASE}/${POKEMON_CATEGORY}/${group.groupId}/prices`),
    ])

    const pricesByProduct = new Map()
    for (const row of pricesPayload.results ?? []) {
      const list = pricesByProduct.get(row.productId) ?? []
      list.push(row)
      pricesByProduct.set(row.productId, list)
    }

    let kept = 0
    for (const product of productsPayload.results ?? []) {
      if (!isSingleCard(product)) continue
      const ext = extMap(product)
      const priced = pickMarketPrice(pricesByProduct.get(product.productId))
      if (!priced) continue
      if (priced.market < RAW_MIN || priced.market > RAW_MAX) continue

      const rarity = ext.Rarity ?? ''
      candidates.push({
        productId: product.productId,
        name: product.name,
        set: group.name.replace(/^SV\d+:\s*/, '').replace(/^ME\d+:\s*/, '').replace(/^SV:\s*/, '').replace(/^ME:\s*/, '').replace(/^SWSH:\s*/, ''),
        setFull: group.name,
        number: cardNumber(ext),
        language: isJapaneseGroup(group.name) ? 'JP' : 'EN',
        rarity,
        score: rarityScore(rarity) * 1000 + priced.market,
        rawPrice: Math.round(priced.market * 100) / 100,
        subType: priced.subType,
        tcgUrl: product.url,
        asOf,
      })
      kept++
    }
    console.log(`${kept} in band`)
  }

  candidates.sort((a, b) => b.score - a.score)
  const capped = candidates.slice(0, MAX_PLAYS)
  console.log(`Candidates in $${RAW_MIN}–$${RAW_MAX}: ${candidates.length}; capped to ${capped.length}`)
  return { lastUpdated, asOf, capped }
}

function emptyComps() {
  return { cgc9: [], cgc10: [], pristine: [] }
}

function cleanProductName(name, number) {
  let n = String(name ?? '').replace(/\s+/g, ' ').trim()
  n = n.replace(/\s+-\s+\d+\/\d+\s*$/i, '').trim()
  if (number) {
    const escaped = String(number).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    n = n.replace(new RegExp(`\\s*[-–]?\\s*#?${escaped}\\s*$`, 'i'), '').trim()
  }
  return n || String(name ?? '').trim()
}

function toCardPlay(c, graded = emptyComps()) {
  const hasGraded =
    graded.cgc9.length + graded.cgc10.length + graded.pristine.length > 0
  const buyUrl =
    typeof c.tcgUrl === 'string' && c.tcgUrl.startsWith('http')
      ? c.tcgUrl
      : `https://www.tcgplayer.com/product/${c.productId}`
  return {
    id: `tcg-${c.productId}`,
    name: cleanProductName(c.name, c.number),
    set: c.set,
    number: c.number,
    game: 'pokemon',
    language: c.language === 'JP' ? 'JP' : 'EN',
    rawPrice: c.rawPrice,
    rawSource:
      'TCGCSV / TCGPlayer market (approx NM for modern; not a true NM SKU)',
    rawAsOf: c.asOf,
    cgc9: graded.cgc9,
    cgc10: graded.cgc10,
    pristine: graded.pristine,
    tcgPlayerProductId: c.productId,
    tcgPlayerUrl: buyUrl,
    rarity: c.rarity || undefined,
    notes: [
      `${c.rarity || 'Unknown rarity'} · ${c.subType}`,
      hasGraded
        ? 'Graded fields are JustTCG sales-based estimates — verify eBay last sold'
        : 'Paste eBay CGC 9 / 10 / Pristine last sold to flag plays',
    ].join(' · '),
  }
}

/**
 * Optional JustTCG enrichment: CGC graded market estimates by tcgplayer product id.
 * Labeled as estimates — not eBay last sold.
 */
async function enrichWithJustTcg(cards) {
  if (!JUSTTCG_KEY) {
    console.log('JUSTTCG_API_KEY not set — skipping graded enrichment (TCGCSV-only feed)')
    return cards.map((c) => toCardPlay(c))
  }

  console.log(`Enriching up to ${JUSTTCG_ENRICH_CAP} cards via JustTCG CGC graded estimates…`)
  const out = []
  const enrichTargets = cards.slice(0, JUSTTCG_ENRICH_CAP)

  for (let i = 0; i < cards.length; i++) {
    const c = cards[i]
    if (i >= JUSTTCG_ENRICH_CAP) {
      out.push(toCardPlay(c))
      continue
    }

    await sleep(150)
    const url = new URL('https://api.justtcg.com/v2/cards')
    url.searchParams.set('tcgplayer_id', String(c.productId))
    url.searchParams.set('graded', 'only')
    url.searchParams.set('grading_company', 'CGC')
    url.searchParams.set('game', 'pokemon')

    try {
      const json = await fetchJson(url.toString(), {
        headers: { 'x-api-key': JUSTTCG_KEY },
      })
      const graded = emptyComps()
      const asOf = c.asOf
      const items = Array.isArray(json.data) ? json.data : json.data ? [json.data] : []

      for (const card of items) {
        for (const variant of card.variants ?? []) {
          if (variant.type !== 'graded') continue
          const g = variant.grading
          if (!g || g.company !== 'CGC') continue
          const market =
            variant.markets?.[0]?.price ??
            variant.price ??
            variant.marketPrice ??
            null
          if (typeof market !== 'number' || market <= 0) continue

          const comp = {
            price: Math.round(market * 100) / 100,
            soldAt: asOf,
            title: `${c.name} ${g.canonical || `CGC ${g.grade}`} (JustTCG estimate)`,
          }

          const label = (g.grade_label || '').toLowerCase()
          if (label.includes('pristine')) {
            graded.pristine.push(comp)
          } else if (g.grade === 10) {
            graded.cgc10.push(comp)
          } else if (g.grade === 9) {
            graded.cgc9.push(comp)
          }
        }
      }

      out.push(toCardPlay(c, graded))
      if ((i + 1) % 10 === 0) {
        console.log(`  JustTCG ${i + 1}/${enrichTargets.length}`)
      }
    } catch (err) {
      console.warn(`  JustTCG miss for ${c.productId}: ${err.message}`)
      out.push(toCardPlay(c))
    }
  }

  return out
}

async function main() {
  console.log(`Building plays feed (band $${RAW_MIN}–$${RAW_MAX}, max ${MAX_PLAYS})…`)
  const { lastUpdated, asOf, capped } = await loadTcgcsvUniverse()
  const plays = await enrichWithJustTcg(capped)

  const hasJustTcg = Boolean(JUSTTCG_KEY)
  const gradedCount = plays.filter(
    (p) => p.cgc9.length + p.cgc10.length + p.pristine.length > 0,
  ).length

  const payload = {
    sourceLabel: hasJustTcg
      ? `TCGCSV market (≈NM) + JustTCG CGC estimates · synced ${asOf}`
      : `TCGCSV / TCGPlayer market (≈NM for modern) · synced ${asOf} · graded comps: verify on eBay`,
    updatedAt: new Date().toISOString(),
    tcgcsvLastUpdated: lastUpdated,
    rawBand: { min: RAW_MIN, max: RAW_MAX },
    meta: {
      playCount: plays.length,
      gradedEstimateCount: gradedCount,
      justTcgEnabled: hasJustTcg,
      rawSourceNote:
        'TCGCSV marketPrice is TCGPlayer-derived selling price; for modern cards it usually tracks Near Mint but is not a guaranteed NM SKU.',
      gradedSourceNote: hasJustTcg
        ? 'JustTCG CGC prices are sales-based market estimates, not eBay last sold. Always verify on eBay sold.'
        : 'No free public eBay sold API. Graded fields empty until JUSTTCG_API_KEY is set or comps are added manually.',
    },
    plays,
  }

  await mkdir(path.dirname(OUT_FILE), { recursive: true })
  await writeFile(OUT_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  console.log(`Wrote ${plays.length} plays → ${path.relative(ROOT, OUT_FILE)}`)
  console.log(`Graded estimates present on ${gradedCount} cards`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
