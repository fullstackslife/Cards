import type { CardPlay } from '../data/types'

/** Strip TCGPlayer-style "Name - 123/456" duplication from product titles. */
export function cleanCardName(name: string, number?: string): string {
  let n = name.replace(/\s+/g, ' ').trim()
  // "Meowth ex - 121/088" → "Meowth ex"
  n = n.replace(/\s+-\s+\d+\/\d+\s*$/i, '').trim()
  if (number) {
    const escaped = number.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    n = n.replace(new RegExp(`\\s*[-–]?\\s*#?${escaped}\\s*$`, 'i'), '').trim()
  }
  return n || name.trim()
}

export function displayCardTitle(card: Pick<CardPlay, 'name' | 'number'>): string {
  return cleanCardName(card.name, card.number)
}

/** Prefer explicit product id; fall back to notes / id `tcg-123`. */
export function tcgPlayerProductId(card: CardPlay): number | undefined {
  if (typeof card.tcgPlayerProductId === 'number' && card.tcgPlayerProductId > 0) {
    return card.tcgPlayerProductId
  }
  const fromNotes = card.notes?.match(/TCGPlayer product\s+(\d+)/i)
  if (fromNotes) return Number(fromNotes[1])
  const fromId = card.id.match(/^tcg-(\d+)$/i)
  if (fromId) return Number(fromId[1])
  return undefined
}

export function tcgPlayerBuyUrl(card: CardPlay): string | undefined {
  if (card.tcgPlayerUrl?.startsWith('http')) return card.tcgPlayerUrl
  const id = tcgPlayerProductId(card)
  if (id == null) return undefined
  return `https://www.tcgplayer.com/product/${id}`
}

export function rarityLabel(card: CardPlay): string | undefined {
  if (card.rarity?.trim()) return card.rarity.trim()
  const m = card.notes?.match(/^([^·]+)/)
  const rarity = m?.[1]?.trim()
  if (!rarity || /unknown/i.test(rarity)) return undefined
  if (/Holofoil|Normal|Reverse/i.test(rarity) && !/Rare|Illustration|Promo|ACE/i.test(rarity)) {
    return undefined
  }
  return rarity
}
