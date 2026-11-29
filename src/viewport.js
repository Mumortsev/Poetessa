import { HOME } from './routes'

export function homeAnchor() {
  const hash = location.hash.slice(1)
  return ['mezhdu-strok', 'izbrannoe', 'stikhi'].includes(hash)
    ? document.getElementById(hash)
    : null
}

export function restoreViewport({ path, entered, homeScroll, poemScroll }, context, library) {
  if (path === HOME) {
    const anchor = homeAnchor()
    if (anchor && (!entered || homeScroll <= 0)) anchor.scrollIntoView()
    else if (entered) window.scrollTo(0, homeScroll || 0)
    return
  }
  const y = library ? context.scroll : poemScroll ?? context.readingPositions?.[path]
  window.scrollTo(0, y || 0)
  const focus = library && context.anchor
    && document.querySelector(`.cover[data-poem="${CSS.escape(context.anchor)}"] a`)
  const heading = document.querySelector('main h1')
  if (focus || heading) (focus || heading).focus({ preventScroll: true })
}
