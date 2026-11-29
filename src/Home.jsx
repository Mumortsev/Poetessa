import Cover from './Cover'
import Hero from './Hero'
import { About } from './Site'
import Gallery from './Gallery'
import { LIBRARY, href } from './routes'

export default function Home({ instant, navigate, prepareLibrary, poems = [], favorites = [], toggleFavorite, loadError, retry }) {
  return (
    <main id="content" className="home" tabIndex="-1">
      <Hero instant={instant} navigate={navigate} prepareLibrary={prepareLibrary} />
      <About embedded><Gallery /></About>
      <section id="stikhi" className="interior home-poems" aria-labelledby="home-poems-heading" tabIndex="-1">
        <h2 id="home-poems-heading">Избранное</h2>
        <div id="izbrannoe">
          {loadError ? <p role="status">Не удалось загрузить избранное. <button className="text-button" onClick={retry}>Повторить</button></p>
            : favorites.length && !poems.length ? <p role="status">Загрузка избранного…</p>
            : favorites.length ? <ul className="cover-grid">
              {favorites.map((id) => poems.find((poem) => poem.id === id)).filter(Boolean).map((poem) =>
                <Cover key={poem.id} poem={poem} navigate={navigate} saved toggleFavorite={toggleFavorite} heading="h3" />)}
            </ul> : <div className="home-favorites-empty">
              <p>Добавляйте понравившиеся стихотворения в избранное с помощью закладки.</p>
              <a className="text-button" href={href(LIBRARY)} onClick={navigate?.(LIBRARY)}>Выбрать стихотворения</a>
            </div>}
        </div>
        <a className="home-library-link" href={href(LIBRARY)}
          data-library-entry onClick={navigate?.(LIBRARY)} onPointerEnter={prepareLibrary} onFocus={prepareLibrary}>
          <span className="eyebrow">Все стихотворения</span>
          <span className="home-library-link__title" data-library-source>Библиотека</span>
          <span className="home-library-link__arrow" aria-hidden="true">→</span>
        </a>
      </section>
    </main>
  )
}
