import Signature from './Signature'
import { Portrait } from './Hero'
import { ABOUT, HOME, LIBRARY, PROFILE, href } from './routes'

export function SiteHeader({
  library, about, navigate, motionOff = false, toggleMotion, darkTheme = false, toggleTheme,
}) {
  const links = (closeMenu = false) => (
    <>
      <a href={href(LIBRARY)} onClick={follow(LIBRARY, closeMenu)} aria-current={library ? 'page' : undefined}>Стихи</a>
      <a href={href(ABOUT)} onClick={follow(ABOUT, closeMenu)} aria-current={about ? 'page' : undefined}>Об авторе</a>
    </>
  )

  function follow(path, closeMenu) {
    return (event) => {
      if (closeMenu) event.currentTarget.closest('details').open = false
      navigate?.(path)(event)
    }
  }

  return (
    <header className="site-header">
      <a href={href(HOME)} onClick={navigate?.(HOME)} className="brand" aria-label="Анжела Федоренко — главная"><Signature /></a>
      <div className="site-nav">
        <nav className="desktop-nav" aria-label="Основная навигация">{links()}</nav>
        <details className="compact-nav" onKeyDown={(event) => {
          if (event.key === 'Escape' && event.currentTarget.open) {
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary').focus()
          }
        }}>
          <summary className="icon-button" aria-label="Меню сайта">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M4 8h14M4 14h14" />
            </svg>
          </summary>
          <nav aria-label="Основная навигация">{links(true)}</nav>
        </details>
        <button className="theme-toggle icon-button" aria-label="Тёмная тема" aria-pressed={darkTheme}
          title={darkTheme ? 'Включить светлую тему' : 'Включить тёмную тему'} onClick={toggleTheme} type="button">
          <svg className="theme-toggle__moon" aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M18.7 13.1A7.9 7.9 0 0 1 8.9 3.3a7.9 7.9 0 1 0 9.8 9.8Z" />
          </svg>
          <svg className="theme-toggle__sun" aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <circle cx="11" cy="11" r="4.1" />
            <path d="M11 2.4v2m0 13.2v2M2.4 11h2m13.2 0h2M4.9 4.9l1.4 1.4m9.4 9.4 1.4 1.4m0-12.2-1.4 1.4m-9.4 9.4-1.4 1.4" />
          </svg>
        </button>
        <button className="motion-toggle icon-button" aria-label="Отключить движение" aria-pressed={motionOff}
          title={motionOff ? 'Разрешить анимацию' : 'Отключить анимацию'} onClick={toggleMotion} type="button">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M3 16c2.5 0 3.7-10 6.5-10s2.8 8 5.8 8c1.6 0 2.8-2 3.7-4" />
            {motionOff && <path d="m4 4 14 14" />}
          </svg>
        </button>
      </div>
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
        <p>В «Географии чувств» собраны стихи о близости, воспоминаниях и тех переживаниях, для которых порой трудно найти слова. Здесь каждая строка приглашает остановиться и прислушаться к себе.</p>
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
