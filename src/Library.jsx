import { useMemo } from 'react'

export function Bookmark({ active }) {
  return (
    <svg aria-hidden="true" width="18" height="22" viewBox="0 0 18 22" fill={active ? 'currentColor' : 'none'}>
      <path d="M3 2h12v17l-6-4-6 4V2Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
    </svg>
  )
}

function searchable(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е')
}

function initials(title) {
  const words = title.match(/\p{L}+/gu) ?? []
  return (words.length > 1 ? words.slice(0, 3).map((word) => word[0]).join('') : words[0]?.slice(0, 2))
    ?.toLocaleUpperCase('ru') || '✦'
}

function CoverArt({ title }) {
  const glyphs = initials(title)
  return (
    <div className="cover-art" aria-hidden="true">
      <div className="cover-art__type">
        {Array.from({ length: 7 }, (_, index) => (
          <div className="cover-art__line" key={index}>{glyphs} {glyphs} {glyphs} {glyphs}</div>
        ))}
      </div>
    </div>
  )
}

export default function Library({ poems, favorites, toggleFavorite, filters, setFilters, navigate }) {
  const { query, category, order, savedOnly } = filters
  const categories = useMemo(
    () => [...new Set(poems.map((poem) => poem.category))].sort((a, b) => a.localeCompare(b, 'ru')),
    [poems],
  )
  const numbers = useMemo(() => new Map(poems.map(({ id }, index) => [id, index + 1])), [poems])
  const visible = useMemo(() => {
    const terms = searchable(query.trim()).split(/\s+/)
    const matches = poems.filter((poem) => {
      if ((category && poem.category !== category) || (savedOnly && !favorites.includes(poem.id))) return false
      const haystack = searchable(`${poem.title}\n${poem.text}`)
      return terms.every((term) => haystack.includes(term))
    })
    return order === 'oldest' ? matches.reverse() : matches
  }, [poems, category, query, order, savedOnly, favorites])

  function change(key, value) {
    setFilters({ ...filters, [key]: value })
  }

  function randomPoem() {
    const poem = visible[Math.floor(Math.random() * visible.length)]
    if (poem) navigate(`#/poem/${poem.id}`)()
  }

  return (
    <main id="content" className="interior library">
      <div className="editorial-heading">
        <div className="library-masthead">
          <p className="eyebrow">Собрание стихотворений</p>
          <h1 tabIndex="-1">Библиотека</h1>
        </div>
        <div className="editorial-heading__rule">
          <span>{visible.length === poems.length ? `${poems.length} произведений` : `${visible.length} из ${poems.length} произведений`}</span>
          <button className="text-button" onClick={randomPoem} disabled={!visible.length}>Случайное стихотворение</button>
        </div>
      </div>
      <div className="library-tools" aria-label="Фильтры библиотеки">
        <label className="search">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <input aria-label="Поиск по названию или строке" type="search" placeholder="Поиск" value={query}
            onChange={(event) => change('query', event.target.value)} />
        </label>
        <select aria-label="Тематика" value={category} onChange={(event) => change('category', event.target.value)}>
          <option value="">Все темы</option>
          {categories.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <select aria-label="Порядок публикации" value={order} onChange={(event) => change('order', event.target.value)}>
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала ранние</option>
        </select>
        <button className="filter-bookmark" aria-pressed={savedOnly} onClick={() => change('savedOnly', !savedOnly)}>
          <Bookmark active={savedOnly} /> Избранное
        </button>
      </div>
      <p className="sr-only" role="status">Найдено произведений: {visible.length}</p>
      {visible.length ? (
        <ul className="cover-grid">
          {visible.map((poem) => {
            const number = numbers.get(poem.id)
            const path = `#/poem/${poem.id}`
            const saved = favorites.includes(poem.id)
            return (
              <li className="cover" key={poem.id} data-poem={poem.id} data-cover-tone={(number - 1) % 6}
                data-cover-layout={(number - 1) % 3}>
                <a className="cover__link" href={path} onClick={navigate(path)} aria-label={poem.title}>
                  <CoverArt title={poem.title} />
                  <span className="cover__serial">№ {String(number).padStart(3, '0')}</span>
                  <h2 className="cover__title">{poem.title}</h2>
                  <time className="cover__date" dateTime={dateTime(poem)}>{poem.date}</time>
                </a>
                <button className="icon-button cover__save" aria-pressed={saved} title={saved ? 'Убрать из избранного' : 'В избранное'}
                  aria-label={`Избранное: ${poem.title}`} onClick={() => toggleFavorite(poem.id)}>
                  <Bookmark active={saved} />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="library-empty">{savedOnly && !favorites.length ? 'В избранном пока пусто.' : 'По этим фильтрам ничего не найдено.'}</p>
      )}
    </main>
  )
}

export function dateTime(poem) {
  return `${poem.date.split('.').reverse().join('-')}T${poem.time}`
}
