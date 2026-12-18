import type { CardPlay, CompOverride, CompOverridesMap, GradeOverride, SoldComp } from '../data/types'

const STORAGE_KEY = 'slab-edge:comp-overrides:v1'

function overrideToComp(o: GradeOverride, label: string): SoldComp {
  return {
    price: o.price,
    soldAt: o.soldAt?.trim() || new Date().toISOString().slice(0, 10),
    title: `${label} (manual eBay paste)`,
  }
}

/** Apply localStorage paste overrides onto feed cards (override wins). */
export function applyCompOverride(card: CardPlay, override?: CompOverride): CardPlay {
  if (!override) return card
  const next: CardPlay = { ...card }
  if (override.cgc9 && Number.isFinite(override.cgc9.price) && override.cgc9.price > 0) {
    next.cgc9 = [overrideToComp(override.cgc9, 'CGC 9')]
  }
  if (override.cgc10 && Number.isFinite(override.cgc10.price) && override.cgc10.price > 0) {
    next.cgc10 = [overrideToComp(override.cgc10, 'CGC 10')]
  }
  if (override.pristine && Number.isFinite(override.pristine.price) && override.pristine.price > 0) {
    next.pristine = [overrideToComp(override.pristine, 'CGC Pristine')]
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
  // Drop empty grade slots
  for (const key of ['cgc9', 'cgc10', 'pristine'] as const) {
    const g = next[key]
    if (!g || !Number.isFinite(g.price) || g.price <= 0) {
      delete next[key]
    }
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
