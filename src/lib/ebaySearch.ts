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
