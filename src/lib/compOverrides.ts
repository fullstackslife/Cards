import type {
  CardPlay,
  CompOverride,
  CompOverridesMap,
  GradeOverride,
  GradeSale,
  SoldComp,
} from '../data/types'

const STORAGE_KEY = 'slab-edge:comp-overrides:v1'

/** Normalize a grade override into SoldComp[] for compValue (5-in-30). */
export function overrideToComps(o: GradeOverride, label: string): SoldComp[] {
  const sales: GradeSale[] =
    o.sales && o.sales.length > 0
      ? o.sales.filter((s) => Number.isFinite(s.price) && s.price > 0)
      : [{ price: o.price, soldAt: o.soldAt }]

  return sales.map((s, i) => ({
    price: s.price,
    soldAt: s.soldAt?.trim() || new Date().toISOString().slice(0, 10),
    title: `${label} (manual eBay paste${sales.length > 1 ? ` #${i + 1}` : ''})`,
  }))
}

/** Apply localStorage paste overrides onto feed cards (override wins). */
export function applyCompOverride(card: CardPlay, override?: CompOverride): CardPlay {
  if (!override) return card
  const next: CardPlay = { ...card }
  if (override.cgc9 && Number.isFinite(override.cgc9.price) && override.cgc9.price > 0) {
    next.cgc9 = overrideToComps(override.cgc9, 'Floor grade')
  }
  if (override.cgc10 && Number.isFinite(override.cgc10.price) && override.cgc10.price > 0) {
    next.cgc10 = overrideToComps(override.cgc10, 'CGC 10')
  }
  if (override.pristine && Number.isFinite(override.pristine.price) && override.pristine.price > 0) {
    next.pristine = overrideToComps(override.pristine, 'CGC Pristine')
  }
  return next
}

export function applyAllOverrides(
  cards: CardPlay[],
  overrides: CompOverridesMap,
): CardPlay[] {
  return cards.map((c) => applyCompOverride(c, overrides[c.id]))
}

export function hasAnyOverride(o?: CompOverride): boolean {
  if (!o) return false
  return Boolean(
    (o.cgc9 && o.cgc9.price > 0) ||
      (o.cgc10 && o.cgc10.price > 0) ||
      (o.pristine && o.pristine.price > 0),
  )
}

export function loadCompOverrides(): CompOverridesMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as CompOverridesMap
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed
  } catch {
    return {}
  }
}

export function saveCompOverrides(map: CompOverridesMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Quota / private mode — ignore; UI still works for the session.
  }
}

/** Collapse sales[] into primary price/soldAt (newest by date). */
export function normalizeGradeOverride(g: GradeOverride): GradeOverride | undefined {
  if (!Number.isFinite(g.price) || g.price <= 0) {
    if (!g.sales?.length) return undefined
  }
  const sales = (g.sales ?? [])
    .filter((s) => Number.isFinite(s.price) && s.price > 0)
    .map((s) => ({
      price: s.price,
      soldAt: s.soldAt?.trim() || undefined,
    }))

  if (sales.length === 0 && Number.isFinite(g.price) && g.price > 0) {
    sales.push({ price: g.price, soldAt: g.soldAt?.trim() || undefined })
  }

  if (sales.length === 0) return undefined

  const sorted = [...sales].sort((a, b) =>
    (b.soldAt ?? '').localeCompare(a.soldAt ?? ''),
  )
  const newest = sorted[0]!
  return {
    price: newest.price,
    soldAt: newest.soldAt,
    sales: sales.length > 1 ? sales : undefined,
  }
}

export function upsertCompOverride(
  map: CompOverridesMap,
  cardId: string,
  patch: CompOverride,
): CompOverridesMap {
  const prev = map[cardId] ?? {}
  const next: CompOverride = {
    ...prev,
    ...patch,
    savedAt: new Date().toISOString(),
  }
  // Drop empty grade slots; normalize multi-sale
  for (const key of ['cgc9', 'cgc10', 'pristine'] as const) {
    const g = next[key]
    if (!g) {
      delete next[key]
      continue
    }
    const normalized = normalizeGradeOverride(g)
    if (!normalized) delete next[key]
    else next[key] = normalized
  }
  const out = { ...map }
  if (!hasAnyOverride(next)) {
    delete out[cardId]
  } else {
    out[cardId] = next
  }
  return out
}

export function clearCompOverride(map: CompOverridesMap, cardId: string): CompOverridesMap {
  const out = { ...map }
  delete out[cardId]
  return out
}
