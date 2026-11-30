import { useEffect, useRef, useState } from 'react'
import { BASE } from './routes'

const photographs = [
  { description: 'Анжела Федоренко на прогулке', width: 963 },
  { description: 'Анжела Федоренко осенью', width: 962 },
  { description: 'Анжела Федоренко у зеркала', width: 1035 },
  { description: 'Портрет Анжелы Федоренко', width: 1054 },
  { description: 'Анжела Федоренко на террасе', width: 1020 },
]

const imageUrl = (number, width) => `${BASE}images/gallery/portrait-${number + 1}${width ? `-${width}` : ''}.webp`

export default function Gallery() {
  const [index, setIndex] = useState(null)
  const dialog = useRef(null)
  const returnFocus = useRef(null)
  const gesture = useRef(null)

  function show(number, event) {
    returnFocus.current = event.currentTarget
    setIndex(number)
    dialog.current.showModal()
  }
  function move(step) {
    setIndex((current) => (current + step + photographs.length) % photographs.length)
  }
  function startSwipe(event) {
    if (!event.isPrimary || event.pointerType === 'mouse') {
      gesture.current = null
      return
    }
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function endSwipe(event) {
    const start = gesture.current
    if (start?.id !== event.pointerId) return
    gesture.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.3) move(dx < 0 ? 1 : -1)
  }

  useEffect(() => {
    const element = dialog.current
    const close = () => {
      setIndex(null)
      returnFocus.current?.focus({ preventScroll: true })
    }
    element.addEventListener('close', close)
    return () => element.removeEventListener('close', close)
  }, [])

  return (
    <div className="gallery" aria-label="Фотографии Анжелы Федоренко">
      <div className="gallery__grid">
        {photographs.map(({ description, width }, number) => (
          <button key={description} className="gallery__item" onClick={(event) => show(number, event)}
            aria-label={`Открыть фотографию: ${description}`} type="button">
            <img src={imageUrl(number, 480)} srcSet={`${imageUrl(number, 480)} 480w, ${imageUrl(number, 768)} 768w`}
              sizes={number === 0 ? '(max-width: 660px) 92vw, 46vw' : '(max-width: 660px) 45vw, 23vw'}
              alt={description} loading="lazy" decoding="async" width={width} height="1280" />
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="gallery-dialog" aria-label="Просмотр фотографий"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close() }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}>
        <button className="gallery-dialog__close" type="button" onClick={() => dialog.current.close()} aria-label="Закрыть">×</button>
        {index !== null && (
          <img src={imageUrl(index)} alt={photographs[index].description} draggable={false}
            onPointerDown={startSwipe} onPointerUp={endSwipe}
            onPointerCancel={() => { gesture.current = null }} />
        )}
        <div className="gallery-dialog__controls">
          <button type="button" onClick={() => move(-1)} aria-label="Предыдущая фотография" aria-keyshortcuts="ArrowLeft">←</button>
          <span aria-live="polite">{index === null ? 0 : index + 1} / {photographs.length}</span>
          <button type="button" onClick={() => move(1)} aria-label="Следующая фотография" aria-keyshortcuts="ArrowRight">→</button>
        </div>
      </dialog>
    </div>
  )
}
