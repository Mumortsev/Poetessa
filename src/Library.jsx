import { memo, useMemo, useRef } from 'react'
import Bookmark from './Bookmark'
import { coverGlyphs, dateTime, defaultFilters } from './catalogue'
import { href, poemPath } from './routes'

const CoverArt = memo(function CoverArt({ title }) {
  const glyphs = coverGlyphs(title)
  return (
    <div className="cover-art" aria-hidden="true">
      <div className="cover-art__type">
        {Array.from({ length: 5 }, (_, index) => (
          <div className="cover-art__line" key={index}>{glyphs} {glyphs} {glyphs} {glyphs}</div>
        ))}
      </div>
    </div>
  )
})

export default function Library({
  poems, results, favorites, toggleFavorite, filters, setFilters, limit, showMore, navigate,
}) {
  const { query, category, year, order, savedOnly } = filters
  const search = useRef(null)
  const categories = useMemo(
    () => [...new Set(poems.map((poem) => poem.category))].sort((a, b) => a.localeCompare(b, 'ru')),
    [poems],
  )
  const years = useMemo(() => [...new Set(poems.map((poem) => poem.year))].sort().reverse(), [poems])
  const filtered = query.trim() || category || year || order !== defaultFilters.order || savedOnly

  function change(key, value) {
    setFilters({ ...filters, [key]: value })
  }

  function reset() {
    setFilters(defaultFilters)
    search.current.focus()
  }

  function randomPoem() {
    const poem = results[Math.floor(Math.random() * results.length)]
    if (poem) navigate(poemPath(poem.id))()
  }

  return (
    <main id="content" className="interior library">
      <div className="editorial-heading">
        <div className="library-masthead">
          <p className="eyebrow">Собрание стихотворений</p>
          <h1 tabIndex="-1">Библиотека</h1>
        </div>
        <div className="editorial-heading__rule">
          <span role="status">{results.length === poems.length ? `${poems.length} произведений` : `${results.length} из ${poems.length} произведений`}</span>
          <button className="text-button" onClick={randomPoem} disabled={!results.length}>Случайное стихотворение</button>
        </div>
      </div>
      <div className="library-tools" role="search" aria-label="Поиск и фильтры библиотеки">
        <label className="search">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <input ref={search} aria-label="Поиск по названию или строке" type="search" placeholder="Поиск" value={query}
            onChange={(event) => change('query', event.target.value)} />
        </label>
        <select aria-label="Тематика" value={category} onChange={(event) => change('category', event.target.value)}>
          <option value="">Все темы</option>
          {categories.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <select aria-label="Год публикации" value={year} onChange={(event) => change('year', event.target.value)}>
          <option value="">Все годы</option>
          {years.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select aria-label="Сортировка стихотворений" value={order} onChange={(event) => change('order', event.target.value)}>
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала ранние</option>
          <option value="title-asc">Название А–Я</option>
          <option value="title-desc">Название Я–А</option>
        </select>
        <button className="filter-bookmark" aria-pressed={savedOnly} onClick={() => change('savedOnly', !savedOnly)}>
          <Bookmark active={savedOnly} /> Избранное
        </button>
      </div>
      {filtered && <button className="text-button library-reset" onClick={reset}>Сбросить фильтры</button>}
      {results.length ? (
        <ul className="cover-grid">
          {results.slice(0, limit).map((poem) => {
            const number = poem.number
            const path = poemPath(poem.id)
            const saved = favorites.includes(poem.id)
            return (
              <li className="cover" key={poem.id} data-poem={poem.id} data-cover-tone={(number - 1) % 6}
                data-cover-layout={(number - 1) % 3}>
                <a className="cover__link" href={href(path)} onClick={navigate(path)}>
                  <CoverArt title={poem.title} />
                  <span className="cover__serial">№ {String(number).padStart(3, '0')}</span>
                  <h2 className="cover__title" style={{ '--title-word': poem.longest }}>{poem.title}</h2>
                  <span className="cover__details">
                    <span className="cover__genre">{poem.category}</span>
                    <time className="cover__date" dateTime={dateTime(poem)}>{poem.date}</time>
                  </span>
                </a>
                <button className="icon-button cover__save" aria-pressed={saved} title={saved ? 'Убрать из избранного' : 'В избранное'}
                  aria-label={`Избранное: ${poem.title}`} onClick={() => toggleFavorite(poem)}>
                  <Bookmark active={saved} />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="library-empty">{savedOnly && !favorites.length
          ? 'В избранном пока пусто. Стихотворения можно сохранить закладкой на обложке.'
          : 'По выбранным фильтрам ничего не найдено. Измените запрос или сбросьте фильтры.'}</p>
      )}
      {results.length > limit && (
        <button className="outline-button library-more" onClick={showMore}>
          Показать ещё {Math.min(results.length - limit, 30)} из {results.length - limit}
        </button>
      )}
    </main>
  )
}
