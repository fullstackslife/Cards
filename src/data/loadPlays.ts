import type { CardPlay } from './types'
import { DATA_MODE, samplePlays } from './samplePlays'

/**
 * Single swap point for live data.
 * v1: samplePlays (bundled).
 * Later: public/data/plays.json refreshed by a GitHub Action or manual upload.
 */
export async function loadPlays(): Promise<{
  plays: CardPlay[]
  mode: 'sample' | 'live'
  sourceLabel: string
}> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/plays.json`, {
      cache: 'no-store',
    })
    if (res.ok) {
      const json = (await res.json()) as { plays?: CardPlay[]; sourceLabel?: string }
      if (json.plays?.length) {
        return {
          plays: json.plays,
          mode: 'live',
          sourceLabel: json.sourceLabel ?? 'plays.json feed',
        }
      }
    }
  } catch {
    // Fall through to sample data — expected on first Pages deploy with no feed file.
  }

  return {
    plays: samplePlays,
    mode: DATA_MODE,
    sourceLabel: 'bundled sample comps',
  }
}
