import type { CardPlay, FloorGrade } from '../data/types'
import { cleanCardName } from './cardIdentity'

/** Deep-link helpers so users can verify comps without leaving the app flow. */

/** eBay category: Pokémon TCG. One Piece uses broader CCG search (no tight category). */
const EBAY_POKEMON_CATEGORY = '183454'

export function ebaySoldSearchUrl(
  query: string,
  opts?: { game?: CardPlay['game'] },
): string {
  const params = new URLSearchParams({
    _nkw: query,
    LH_Sold: '1',
    LH_Complete: '1',
    rt: 'nc',
  })
  // Pokémon gets a tight category; One Piece / other stay unscoped so listings match.
  if (opts?.game !== 'one_piece') {
    params.set('_sacat', EBAY_POKEMON_CATEGORY)
  }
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
  opts?: { game?: CardPlay['game']; edition?: CardPlay['edition']; language?: CardPlay['language'] },
): string {
  const clean = cleanCardName(name, number)
  const num = number.trim()
  const setBit = set
    .replace(/^Scarlet\s*&\s*Violet\s+/i, '')
    .replace(/^OP\d+:\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  const gameBit =
    opts?.game === 'one_piece'
      ? 'One Piece'
      : opts?.game === 'pokemon' || !opts?.game
        ? 'Pokemon'
        : ''
  const editionBit =
    opts?.edition === '1st'
      ? '1st Edition'
      : opts?.edition === 'unlimited'
        ? 'Unlimited'
        : opts?.edition === 'shadowless'
          ? 'Shadowless'
          : ''
  const langBit = opts?.language === 'JP' ? 'Japanese' : ''

  // Prefer: Name + collector number + grade + game (+ edition / language when known)
  const parts = [clean, num, setBit, grade, gameBit, editionBit, langBit].filter(Boolean)
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

export type EbayGradeKey = 'cgc9' | 'cgc10' | 'pristine'

/** One-click sold searches for floor grade / 10 / Pristine (candidate workflow). */
export function ebaySoldLinksForCard(
  card: CardPlay,
  floorGrade: FloorGrade = 9,
): Record<EbayGradeKey, { label: string; url: string; query: string }> {
  const gradeLabels: Record<EbayGradeKey, string> = {
    cgc9: `CGC ${floorGrade}`,
    cgc10: 'CGC 10',
    pristine: 'CGC Pristine',
  }
  const keys: EbayGradeKey[] = ['cgc9', 'cgc10', 'pristine']
  const out = {} as Record<EbayGradeKey, { label: string; url: string; query: string }>
  for (const key of keys) {
    const label = gradeLabels[key]
    const q = queryForCard(card.name, card.set, card.number, label, {
      game: card.game,
      edition: card.edition,
      language: card.language,
    })
    out[key] = {
      label,
      url: ebaySoldSearchUrl(q, { game: card.game }),
      query: q,
    }
  }
  return out
}
