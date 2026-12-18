import type { CardPlay, PlaysFeedMeta } from './types'
import { DATA_MODE, samplePlays } from './samplePlays'

/**
 * Load plays from public/data/plays.json (GitHub Action / TCGCSV feed).
 * Falls back to bundled samplePlays when the feed is empty or missing.
 */
export async function loadPlays(): Promise<{
  plays: CardPlay[]
  mode: 'sample' | 'live'
  sourceLabel: string
  updatedAt?: string
}> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/plays.json`, {
      cache: 'no-store',
    })
    if (res.ok) {
      const json = (await res.json()) as {
        plays?: CardPlay[]
        sourceLabel?: string
        updatedAt?: string
      }
      if (json.plays?.length) {
        return {
          plays: json.plays,
          mode: 'live',
          sourceLabel: json.sourceLabel ?? 'plays.json feed',
          updatedAt: json.updatedAt,
        }
      }
    }
  } catch {
    // Fall through to sample data — expected when feed is empty.
  }

  return {
    plays: samplePlays,
    mode: DATA_MODE,
    sourceLabel:
      'DEMO sample only — fake comps; run npm run build:plays or the Update plays feed Action',
    updatedAt: undefined,
  }
}

export type { PlaysFeedMeta }
