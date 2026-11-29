import { useEffect, useRef, useState } from 'react'
import { BASE } from './routes'

const photographs = [
  'Анжела Федоренко на прогулке',
  'Анжела Федоренко осенью',
  'Анжела Федоренко у зеркала',
  'Портрет Анжелы Федоренко',
  'Анжела Федоренко на террасе',
]

export default function Gallery() {
  const [index, setIndex] = useState(0)
  const dialog = useRef(null)
  const returnFocus = useRef(null)
  const imageUrl = (number) => `${BASE}images/gallery/portrait-${number + 1}.webp`

  function show(number, event) {
    returnFocus.current = event.currentTarget
    setIndex(number)
    dialog.current.showModal()
  }
  function move(step) {
    setIndex((current) => (current + step + photographs.length) % photographs.length)
  }
  useEffect(() => {
    const element = dialog.current
    const close = () => returnFocus.current?.focus()
    element.addEventListener('close', close)
    return () => element.removeEventListener('close', close)
  }, [])

  return (
    <div className="interior gallery" aria-label="Фотографии Анжелы Федоренко">
      <div className="gallery__grid">
        {photographs.map((description, number) => (
          <button key={description} className="gallery__item" onClick={(event) => show(number, event)}
            aria-label={`Открыть фотографию: ${description}`} type="button">
            <img src={imageUrl(number)} alt={description} loading="lazy" decoding="async" width="960" height="1200" />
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
        <img src={imageUrl(index)} alt={photographs[index]} />
        <div className="gallery-dialog__controls">
          <button type="button" onClick={() => move(-1)} aria-label="Предыдущая фотография">←</button>
          <span>{index + 1} / {photographs.length}</span>
          <button type="button" onClick={() => move(1)} aria-label="Следующая фотография">→</button>
        </div>
      </dialog>
    </div>
  )
}
