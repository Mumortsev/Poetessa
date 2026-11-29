import { useEffect, useRef } from 'react'
import { BASE, LIBRARY, href } from './routes'

export const portraitMedia = '(max-aspect-ratio: 4/5)'
export const portraitSizes = '(min-width: 820px) 512px, 92vw'
export const landscapeMedia = '(aspect-ratio > 4/5)'
// With object-fit: cover, the height can determine the rendered image width.
export const heroPortraitSizes = 'max(100vw, 75svh)'
export const heroLandscapeSizes = 'calc(max(100vw, 177.778svh) + 29px)'
const asset = (name) => `${BASE}images/${name}?v=2`

export function imageSet(view, type) {
  const widths = view === 'portrait' ? [480, 768, 1086] : [768, 1200, 1536]
  return widths.map((width) => {
    const name = width === 1086 ? view : `${view}-${width}`
    return `${asset(`${name}.${type}`)} ${width}w`
  }).join(', ')
}

export function Portrait({ hero = false, landscape = false, leading = false }) {
  const view = hero || landscape ? 'landscape' : 'portrait'
  const sizes = hero ? heroLandscapeSizes : view === 'landscape' ? '(min-width: 820px) 48vw, 92vw' : portraitSizes

  return (
    <picture className={hero ? 'hero__picture' : undefined}>
      {hero && ['avif', 'webp'].map((type) => (
        <source key={type} media={portraitMedia} type={`image/${type}`}
          srcSet={imageSet('portrait', type)} sizes={heroPortraitSizes} width="1086" height="1448" />
      ))}
      <source media={hero ? landscapeMedia : undefined} type="image/avif" srcSet={imageSet(view, 'avif')} sizes={sizes} />
      <img src={asset(view === 'landscape' ? 'landscape-1200.webp' : 'portrait.webp')}
        srcSet={imageSet(view, 'webp')} sizes={sizes}
        alt={landscape ? 'Анжела Федоренко на террасе' : 'Анжела Федоренко'}
        width={view === 'landscape' ? '1536' : '1086'} height={view === 'landscape' ? '864' : '1448'}
        fetchPriority={hero || leading ? 'high' : undefined} loading={hero || leading ? undefined : 'lazy'}
        decoding={hero || leading ? undefined : 'async'} />
    </picture>
  )
}

export default function Hero({ instant = false, navigate, prepareLibrary }) {
  const hero = useRef(null)

  useEffect(() => {
    if (instant || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 821px)').matches
      || navigator.connection?.saveData || (navigator.hardwareConcurrency || 4) < 4) return
    const element = hero.current
    const picture = element.querySelector('.hero__picture')
    let bounds
    let frame = 0
    const measure = () => { bounds = element.getBoundingClientRect() }
    const move = ({ clientX, clientY }) => {
      if (frame) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const x = (clientX - bounds.left - bounds.width / 2) / bounds.width * 12
        const y = (clientY - bounds.top - bounds.height / 2) / bounds.height * 8
        picture.style.transform = `translate3d(${x}px, ${y}px, 0)`
      })
    }
    const reset = () => {
      cancelAnimationFrame(frame)
      picture.style.transform = ''
    }
    const resize = new ResizeObserver(measure)
    resize.observe(element)
    measure()
    element.addEventListener('pointermove', move, { passive: true })
    element.addEventListener('pointerleave', reset)
    return () => {
      resize.disconnect()
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
      reset()
    }
  }, [instant])

  return (
    <div ref={hero} className="hero">
      <div className="hero__mask"><Portrait hero /><div className="hero__scrim" aria-hidden="true" /></div>
      <div className="hero__copy">
        <h1 className="hero__title" tabIndex="-1">
          <span className="hero__title-clip"><span data-hero-title="left">География</span></span>
          <span className="hero__title-clip"><span data-hero-title="right">чувств</span></span>
        </h1>
        <div className="hero__folio" data-hero-interface>
          <p className="hero__kicker">Портрет между строк</p>
          <a className="hero__action" href={href(LIBRARY)} data-library-entry onClick={navigate?.(LIBRARY)}
            onPointerEnter={prepareLibrary} onFocus={prepareLibrary}><span data-library-source>Читать стихи</span></a>
        </div>
      </div>
    </div>
  )
}
