import type { CardPlay } from '../data/types'
import { cleanCardName } from './cardIdentity'

/** Deep-link helpers so users can verify comps without leaving the app flow. */

export function ebaySoldSearchUrl(query: string): string {
  const params = new URLSearchParams({
    _nkw: query,
    // Pokémon TCG category — tighter results than “all categories”
    _sacat: '183454',
    LH_Sold: '1',
    LH_Complete: '1',
    rt: 'nc',
  })
  return `https://www.ebay.com/sch/i.html?${params.toString()}`
}

/**
 * Build an eBay sold query that actually finds slabs.
 * Avoids duplicated numbers ("Name - 121/088 121/088 …") that return garbage.
 */
export function queryForCard(
  name: string,
  set: string,
  number: string,
  grade: string,
  opts?: { game?: CardPlay['game'] },
): string {
  const clean = cleanCardName(name, number)
  const num = number.trim()
  const setBit = set
    .replace(/^Scarlet\s*&\s*Violet\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  const gameBit =
    opts?.game === 'one_piece'
      ? 'One Piece'
      : opts?.game === 'pokemon' || !opts?.game
        ? 'Pokemon'
        : ''

  // Prefer: Name + collector number + grade + game
  // Set helps when the number is shared across sets; keep it short.
  const parts = [clean, num, setBit, grade, gameBit].filter(Boolean)
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

export type EbayGradeKey = 'cgc9' | 'cgc10' | 'pristine'

const GRADE_LABEL: Record<EbayGradeKey, string> = {
  cgc9: 'CGC 9',
  cgc10: 'CGC 10',
  pristine: 'CGC Pristine',
}

/** One-click sold searches for CGC 9 / 10 / Pristine (candidate workflow). */
export function ebaySoldLinksForCard(card: CardPlay): Record<
  EbayGradeKey,
  { label: string; url: string; query: string }
> {
  const keys: EbayGradeKey[] = ['cgc9', 'cgc10', 'pristine']
  const out = {} as Record<EbayGradeKey, { label: string; url: string; query: string }>
  for (const key of keys) {
    const label = GRADE_LABEL[key]
    const q = queryForCard(card.name, card.set, card.number, label, {
      game: card.game,
    })
    out[key] = { label, url: ebaySoldSearchUrl(q), query: q }
  }
  return out
}
