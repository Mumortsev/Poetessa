import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

// Codrops TextCharacterAnimations, js/hero.js (MIT).
// The original first reveal: letters wait 150% below their masks and rise
// with expo.out. In a poem the same passage runs once per source line.
export function playCharacters(article) {
  const title = article.querySelector('h1')
  const lines = [...article.querySelectorAll('.verse-line[data-character-line]')]
  const running = new Map()

  function reveal(element, lead) {
    const split = SplitText.create(element, {
      type: 'words,chars', mask: 'chars', tag: 'span', charsClass: 'animated-letter', wordsClass: 'animated-word',
      reduceWhiteSpace: false, aria: 'auto',
    })
    const chars = split.chars
    for (const word of split.words) {
      if (word.getBoundingClientRect().width > element.closest('.reading-page').clientWidth) {
        word.classList.add('animated-word--wide')
      }
    }
    gsap.set(chars, { yPercent: 150 })
    element.dataset.characterRevealed = 'running'
    const timeline = gsap.timeline({
      onComplete: () => {
        split.revert()
        running.delete(element)
        element.dataset.characterRevealed = 'settled'
      },
    })
    running.set(element, { timeline, split })
    timeline.to(chars, {
        yPercent: 0, duration: 1.1, ease: 'expo.out',
        stagger: element === title ? Math.min(.07, .55 / Math.max(chars.length - 1, 1)) : Math.min(.07, .45 / Math.max(chars.length - 1, 1)),
      }, lead)
  }

  reveal(title, .15)
  const observed = new IntersectionObserver((entries) => {
    const entering = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)
    entering.sort((a, b) => Number(a.dataset.characterLine) - Number(b.dataset.characterLine))
    let lastStanza
    let stanzaPause = 0
    entering.forEach((line, index) => {
      observed.unobserve(line)
      const stanza = line.closest('.verse-stanza')
      if (lastStanza && stanza !== lastStanza) stanzaPause += .11
      lastStanza = stanza
      reveal(line, .2 + Math.min(.53, index * .073 + stanzaPause))
    })
  }, { rootMargin: '0px 0px 4px 0px' })
  lines.forEach((line) => observed.observe(line))

  return () => {
    observed.disconnect()
    for (const { timeline, split } of running.values()) {
      timeline.kill()
      split.revert()
    }
    for (const element of [title, ...lines]) delete element.dataset.characterRevealed
  }
}
