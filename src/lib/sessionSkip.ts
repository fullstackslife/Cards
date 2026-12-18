const KEY = 'slab-edge:session-skipped:v1'

export type SkippedMap = Record<string, string> // cardId → ISO timestamp

export function loadSkipped(): SkippedMap {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as SkippedMap
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveSkipped(map: SkippedMap): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(map))
  } catch {
    // private mode / quota — ignore
  }
}

export function skipCard(map: SkippedMap, cardId: string): SkippedMap {
  return { ...map, [cardId]: new Date().toISOString() }
}

export function unskipCard(map: SkippedMap, cardId: string): SkippedMap {
  const next = { ...map }
  delete next[cardId]
  return next
}

export function clearSkipped(): SkippedMap {
  return {}
}
