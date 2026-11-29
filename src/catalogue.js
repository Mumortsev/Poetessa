export const PAGE_SIZE = 30
export const defaultFilters = { query: '', category: '', year: '', order: 'newest', savedOnly: false }

const titleCollator = new Intl.Collator('ru', { sensitivity: 'base', ignorePunctuation: true, numeric: true })
const hasTitle = /[\p{L}\p{N}]/u

const normalized = (text) => text.normalize('NFC').toLocaleLowerCase('ru')
  .replaceAll('ё', 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

export function indexCatalogue(poems) {
  const counts = new Map()
  for (const { title } of poems) counts.set(title, (counts.get(title) || 0) + 1)
  return poems.map((poem, index) => ({
    ...poem, number: index + 1, sharedTitle: counts.get(poem.title) > 1, longest: Math.max(...poem.title.split(/\s+/).map((part) => part.length), 1),
    year: poem.date.slice(-4),
    search: normalized(`${poem.title} ${poem.category} ${poem.text}`),
  }))
}

export function selectPoems(poems, filters, favorites) {
  const terms = normalized(filters.query).split(' ').filter(Boolean)
  const saved = new Set(favorites)
  const results = poems.filter((poem) => (
    (!filters.category || poem.category === filters.category)
    && (!filters.year || poem.year === filters.year)
    && (!filters.savedOnly || saved.has(poem.id))
    && terms.every((term) => poem.search.includes(term))
  ))
  if (filters.order === 'oldest') results.reverse()
  if (filters.order === 'title-asc' || filters.order === 'title-desc') {
    const direction = filters.order === 'title-asc' ? 1 : -1
    results.sort((a, b) => {
      const titledA = hasTitle.test(a.title)
      const titledB = hasTitle.test(b.title)
      if (titledA !== titledB) return titledA ? -1 : 1
      return direction * titleCollator.compare(a.title, b.title)
    })
  }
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
