import Cover from './Cover'
import Hero from './Hero'
import { LIBRARY, href } from './routes'

export const featuredPoems = __FEATURED_POEMS__

export default function Home({ instant, navigate, prepareLibrary }) {
  return (
    <main id="content" className="home">
      <Hero instant={instant} />
      <section id="stikhi" className="interior home-poems" aria-labelledby="home-poems-heading" tabIndex="-1">
        <h2 id="home-poems-heading">Стихотворения</h2>
        <ul className="cover-grid">
          {featuredPoems.map((poem) => <Cover key={poem.id} poem={poem} navigate={navigate} heading="h3" />)}
        </ul>
        <a className="home-library-link" href={href(LIBRARY)} aria-label="Открыть библиотеку"
          data-library-entry onClick={navigate?.(LIBRARY)} onPointerEnter={prepareLibrary} onFocus={prepareLibrary}>
          <span className="eyebrow">Все стихотворения</span>
          <span className="home-library-link__title" data-library-source>Библиотека</span>
          <span className="home-library-link__arrow" aria-hidden="true">→</span>
        </a>
      </section>
    </main>
  )
}
