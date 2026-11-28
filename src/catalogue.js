export const PAGE_SIZE = 30
export const defaultFilters = { query: '', category: '', order: 'newest', savedOnly: false }

const normalized = (text) => text.normalize('NFC').toLocaleLowerCase('ru')
  .replaceAll('ё', 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function indexCatalogue(poems) {
  const counts = new Map()
  for (const { title } of poems) counts.set(title, (counts.get(title) || 0) + 1)
  return poems.map((poem, index) => ({
    ...poem, number: index + 1, sharedTitle: counts.get(poem.title) > 1, longest: Math.max(...poem.title.split(/\s+/).map((part) => part.length), 1),
    search: normalized(`${poem.title} ${poem.category} ${poem.text}`),
  }))
}

export function selectPoems(poems, filters, favorites) {
  const terms = normalized(filters.query).split(' ').filter(Boolean)
  const saved = new Set(favorites)
  const results = poems.filter((poem) => (
    (!filters.category || poem.category === filters.category)
    && (!filters.savedOnly || saved.has(poem.id))
    && terms.every((term) => poem.search.includes(term))
  ))
  if (filters.order === 'oldest') results.reverse()
  return results
}

export function coverGlyphs(title) {
  const words = title.match(/\p{L}+/gu) ?? []
  return (words.length > 1 ? words.slice(0, 3).map((word) => word[0]).join('') : words[0]?.slice(0, 2))
    ?.toLocaleUpperCase('ru') || '✦'
}

export function dateTime(poem) {
  return `${poem.date.split('.').reverse().join('-')}T${poem.time}`
}
