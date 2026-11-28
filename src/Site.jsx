import Signature from './Signature'
import { Portrait } from './Hero'
import { ABOUT, HOME, LIBRARY, PROFILE, href } from './routes'

export function SiteHeader({ home, library, about, navigate, motionOff = false, toggleMotion }) {
  return (
    <header className="site-header">
      <a href={href(HOME)} onClick={navigate?.(HOME)} className="brand" aria-label="Анжела Федоренко — главная"><Signature /></a>
      <nav className="site-nav" aria-label="Основная навигация" data-hero-interface={home ? '' : undefined}>
        <a href={href(LIBRARY)} onClick={navigate?.(LIBRARY)} aria-current={library ? 'page' : undefined}>Стихи</a>
        <a href={href(ABOUT)} onClick={navigate?.(ABOUT)} aria-current={about ? 'page' : undefined}>Об авторе</a>
        <button className="motion-toggle icon-button" aria-label="Отключить движение" aria-pressed={motionOff}
          title={motionOff ? 'Разрешить анимацию' : 'Отключить анимацию'} onClick={toggleMotion} type="button">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M3 16c2.5 0 3.7-10 6.5-10s2.8 8 5.8 8c1.6 0 2.8-2 3.7-4" />
            {motionOff && <path d="m4 4 14 14" />}
          </svg>
        </button>
      </nav>
    </header>
  )
}

export function About() {
  return (
    <main id="content" className="interior about">
      <div className="about__text">
        <p className="eyebrow">Об авторе</p>
        <h1 tabIndex="-1">Анжела<br />Федоренко</h1>
        <p>Автор стихотворений о любви, отношениях и внутренней жизни. На её странице на Стихи.ру опубликованы любовная и философская лирика.</p>
        <a className="text-button" href={PROFILE} target="_blank" rel="noreferrer">Страница автора на Стихи.ру</a>
      </div>
      <figure className="about__portrait"><Portrait leading /></figure>
      <figure className="about__landscape"><Portrait landscape /></figure>
    </main>
  )
}

export function SiteFooter({ motionOff, withTop = false }) {
  return (
    <footer className="site-footer">
      <span>© Анжела Федоренко</span>
      {withTop && <button className="text-button top-button" onClick={() => {
        window.scrollTo({ top: 0, behavior: motionOff ? 'instant' : 'smooth' })
        document.querySelector('.brand')?.focus({ preventScroll: true })
      }}>Наверх</button>}
      <a href={PROFILE} target="_blank" rel="noreferrer">Стихи.ру</a>
    </footer>
  )
}
