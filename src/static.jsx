import { Suspense } from 'react'
import Home from './Home'
import Verse from './Verse'
import Library from './Library'
import { About, SiteFooter, SiteHeader } from './Site'
import { dateTime, defaultFilters, indexCatalogue, PAGE_SIZE } from './catalogue'
import { LIBRARY, href, poemPath } from './routes'

export { heroLandscapeSizes, heroPortraitSizes, imageSet, landscapeMedia, portraitMedia, portraitSizes } from './Hero'

export function StaticHome() {
  return (
    <div className="site site--hero">
      <a className="skip-content" href="#content">Перейти к содержимому</a>
      <SiteHeader home />
      <Home />
      <Suspense fallback={null} />
      <SiteFooter withTop />
      <div className="kinetic" aria-hidden="true" />
      <div className="sr-only" role="status"></div>
    </div>
  )
}

export function StaticAbout() {
  return (
    <div className="site">
      <a className="skip-content" href="#content">Перейти к содержимому</a>
      <SiteHeader about />
      <About />
      <Suspense fallback={null} />
      <SiteFooter withTop />
      <div className="kinetic" aria-hidden="true" />
      <div className="sr-only" role="status"></div>
    </div>
  )
}

export function StaticPage({ path, poem, poems }) {
  const library = path === LIBRARY
  const catalogue = library ? indexCatalogue(poems) : []
  return (
    <div className="site">
      <a className="skip-content" href="#content">Перейти к содержимому</a>
      <SiteHeader library={library || Boolean(poem)} />
      {poem && (
        <main id="content" tabIndex="-1" className="interior reader">
          <div className="reader__return"><a className="text-button" href={href(LIBRARY)}>К библиотеке</a></div>
          <article className="reading-page">
            <header className="reading-page__heading">
              <div className="reading-page__folio">
                <p className="eyebrow">{poem.category}</p>
                <time dateTime={dateTime(poem)}>{poem.date}</time>
              </div>
              <h1>{poem.title}</h1>
            </header>
            <div className="reading-tools" aria-hidden="true">
              <div className="font-size">
                <span className="icon-button">А−</span><output>24</output><span className="icon-button">А+</span>
              </div>
            </div>
            <Verse text={poem.text} />
            <a className="text-button" href={poem.source}>Оригинал на Стихи.ру</a>
          </article>
        </main>
      )}
      {library && (
        <>
          <Library poems={catalogue} results={catalogue} favorites={[]} filters={defaultFilters} limit={PAGE_SIZE}
            navigate={() => undefined} />
          <noscript>
            <ul className="interior static-index">
              {poems.slice(PAGE_SIZE).map((item) => <li key={item.id}>
                <a className="text-button" href={href(poemPath(item.id))}>{item.title} · {item.date}</a>
              </li>)}
            </ul>
          </noscript>
        </>
      )}
      <SiteFooter />
    </div>
  )
}
