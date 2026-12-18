import type { CardPlay } from '../data/types'

/** Deep-link helpers so users can verify comps without leaving the app flow. */

export function ebaySoldSearchUrl(query: string): string {
  const params = new URLSearchParams({
    _nkw: query,
    _sacat: '0',
    LH_Sold: '1',
    LH_Complete: '1',
    rt: 'nc',
  })
  return `https://www.ebay.com/sch/i.html?${params.toString()}`
}

export function queryForCard(
  name: string,
  set: string,
  number: string,
  grade: string,
): string {
  return `${name} ${number} ${set} ${grade}`.replace(/\s+/g, ' ').trim()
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
  { label: string; url: string }
> {
  const keys: EbayGradeKey[] = ['cgc9', 'cgc10', 'pristine']
  const out = {} as Record<EbayGradeKey, { label: string; url: string }>
  for (const key of keys) {
    const label = GRADE_LABEL[key]
    const q = queryForCard(card.name, card.set, card.number, label)
    out[key] = { label, url: ebaySoldSearchUrl(q) }
  }
  return out
}
