import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

// Codrops TextCharacterAnimations (MIT), js/hero.js: the original masked
// expo.out rise, with a stagger across each line's letters or words.
export function playCharacters(article, lite) {
  const title = article.querySelector('h1')
  const lines = Array.from(article.querySelectorAll('.verse-line[data-character-line]:not([data-character-revealed=settled])'))
  const running = new Map()
  const pending = []
  let frame = 0

  function finish(element) {
    const active = running.get(element)
    if (active) {
      clearTimeout(active.timeout)
      active.tween?.kill()
      active.split?.revert()
      active.overlay.remove()
      running.delete(element)
    }
    element.dataset.characterRevealed = 'settled'
  }

  function reveal(element, delay) {
    if (document.hidden) return finish(element)
    const source = element.firstElementChild
    const byWord = (lite && element !== title) || source.textContent.length > 110
    const overlay = document.createElement('span')
    overlay.className = 'character-overlay'
    overlay.setAttribute('aria-hidden', 'true')
    overlay.textContent = source.textContent
    element.append(overlay)
    const active = { overlay }
    running.set(element, active)

    try {
      active.split = SplitText.create(overlay, {
        type: byWord ? 'words' : 'words,chars',
        mask: byWord ? 'words' : 'chars',
        tag: 'span', charsClass: 'animated-letter', wordsClass: 'animated-word',
        reduceWhiteSpace: false, aria: 'none',
      })
      const tokens = byWord ? active.split.words : active.split.chars
      if (!tokens.length) return finish(element)
      gsap.set(tokens, { yPercent: 150 })
      element.dataset.characterRevealed = 'running'
      active.tween = gsap.to(tokens, {
        yPercent: 0, duration: lite ? .59 : .76, ease: 'expo.out',
        stagger: { amount: element === title ? .37 : .24 }, delay,
        onComplete: () => finish(element),
      })
      active.timeout = setTimeout(() => finish(element), 1800)
    } catch {
      finish(element)
    }
  }

  function nextFrame() {
    frame = 0
    for (const { element, delay } of pending.splice(0, lite ? 1 : 2)) reveal(element, delay)
    if (pending.length) frame = requestAnimationFrame(nextFrame)
  }

  const observer = new IntersectionObserver((entries) => {
    let stanza
    let pause = 0
    const entering = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => Number(a.target.dataset.characterLine) - Number(b.target.dataset.characterLine))
    entering.forEach(({ target }, index) => {
      observer.unobserve(target)
      const group = target.parentElement
      if (stanza && group !== stanza) pause += .09
      stanza = group
      pending.push({ element: target, delay: .06 + Math.min(.36, index * .045 + pause) })
    })
    if (!frame && pending.length) frame = requestAnimationFrame(nextFrame)
  }, { rootMargin: '0px 0px 100px 0px' })
  if (title.dataset.characterRevealed !== 'settled') reveal(title, .06)
  lines.forEach((line) => observer.observe(line))

  function settleWhenHidden() {
    if (document.hidden) Array.from(running.keys()).forEach(finish)
  }
  document.addEventListener('visibilitychange', settleWhenHidden)
  return () => {
    document.removeEventListener('visibilitychange', settleWhenHidden)
    observer.disconnect()
    cancelAnimationFrame(frame)
    Array.from(running.keys()).forEach(finish)
  }
}
