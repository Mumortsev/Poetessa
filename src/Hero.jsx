import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import widePhoto from '../file_00000000b7548210961ace7936a69a9e~2.jpg'

const portrait = `${import.meta.env.BASE_URL}images/portrait.webp`

export function Portrait({ hero = false, landscape = false }) {
  if (landscape) return <img src={widePhoto} alt="Анжела Федоренко на террасе" width="1536" height="864" loading="lazy" />
  if (!hero) return <img src={portrait} alt="Анжела Федоренко" width="1086" height="1448" loading="lazy" />
  return (
    <picture className="hero__picture">
      <source media="(max-width: 700px), (max-aspect-ratio: 4/5)" srcSet={portrait} width="1086" height="1448" />
      <img src={widePhoto} alt="Анжела Федоренко" width="1536" height="864" fetchPriority="high" />
    </picture>
  )
}

export default function Hero({ ready, instant, navigate }) {
  const hero = useRef(null)

  useEffect(() => {
    if (!ready || instant || !matchMedia('(hover: hover) and (pointer: fine)').matches
      || navigator.connection?.saveData || (navigator.hardwareConcurrency || 4) < 4) return
    const element = hero.current
    const picture = element.querySelector('.hero__picture')
    const translateX = gsap.quickTo(picture, 'x', { duration: 0.85, ease: 'power3.out' })
    const translateY = gsap.quickTo(picture, 'y', { duration: 0.85, ease: 'power3.out' })
    const move = (event) => {
      const bounds = element.getBoundingClientRect()
      translateX((event.clientX - bounds.left - bounds.width / 2) / bounds.width * 13)
      translateY((event.clientY - bounds.top - bounds.height / 2) / bounds.height * 9)
    }
    const reset = () => { translateX(0); translateY(0) }
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', reset)
    return () => {
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
      gsap.killTweensOf(picture)
    }
  }, [ready, instant])

  return (
    <main id="content" ref={hero} className="hero">
      <div className="hero__mask"><Portrait hero /><div className="hero__scrim" aria-hidden="true" /></div>
      <div className="hero__copy">
        <h1 className="hero__title" tabIndex="-1">
          <span className="hero__title-clip"><span data-hero-title="left">География</span></span>
          <span className="hero__title-clip"><span data-hero-title="right">чувств</span></span>
        </h1>
        <div className="hero__folio" data-hero-interface>
          <p className="hero__kicker">Портрет между строк</p>
          <a className="hero__action" href="#/library" onClick={navigate('#/library')}>Читать стихи</a>
        </div>
      </div>
    </main>
  )
}
