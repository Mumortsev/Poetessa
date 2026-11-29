import gsap from 'gsap'
import { coverGlyphs } from './catalogue'

// Codrops KineticTypePageTransition, src/js/typeTransition.js (MIT).
// The original group scale/rotation and separate line timelines run on a
// measured copy of the selected cover's real type instead of the demo's grid.
export function captureCover(cover) {
  if (!cover) return null
  const group = cover.querySelector('.cover-art__type')
  const rect = cover.getBoundingClientRect()
  const type = group.getBoundingClientRect()
  const computed = getComputedStyle(group)
  const viewport = { width: window.innerWidth, height: window.innerHeight }
  const x = Math.max(0, rect.left)
  const y = Math.max(0, rect.top)
  const right = Math.min(viewport.width, rect.right)
  const bottom = Math.min(viewport.height, rect.bottom)
  const visible = right > x && bottom > y
  const centerX = visible ? (right + x) / 2 : viewport.width / 2
  const centerY = visible ? (bottom + y) / 2 : viewport.height / 2

  return {
    id: cover.dataset.poem, tone: cover.dataset.coverTone,
    type: group.cloneNode(true), fontSize: computed.fontSize, lineHeight: computed.lineHeight,
    x: visible ? type.left : centerX - type.width * .25,
    y: visible ? type.top : centerY - type.height * .5,
    centerX, centerY, viewport, visible,
    aperture: visible
      ? `inset(${y}px ${viewport.width - right}px ${viewport.height - bottom}px ${x}px)`
      : 'inset(35% 30% 35% 30%)',
  }
}

const full = 'inset(0% 0% 0% 0%)'
const passed = 'inset(100% 0% 0% 0%)'
const restOpacity = 0.32

export function coverFromPoem(poem, link) {
  const viewport = { width: window.innerWidth, height: window.innerHeight }
  const bounds = link?.getBoundingClientRect()
  const centerX = bounds ? Math.min(viewport.width - 30, bounds.left + bounds.width / 2) : viewport.width / 2
  const centerY = bounds ? Math.min(viewport.height - 25, Math.max(25, bounds.top + bounds.height / 2)) : viewport.height / 2
  const width = Math.min(viewport.width, 420)
  const type = document.createElement('div')
  type.className = 'cover-art__type'
  const glyphs = coverGlyphs(poem.title)
  for (let row = 0; row < 5; row++) {
    const line = document.createElement('div')
    line.className = 'cover-art__line'
    line.textContent = `${glyphs} ${glyphs} ${glyphs} ${glyphs}`
    type.append(line)
  }
  return {
    id: poem.id, tone: String((poem.number - 1) % 6), type, viewport, centerX, centerY,
    fontSize: `${width * .39}px`, lineHeight: `${width * .27}px`, x: centerX - width * .7, y: centerY - width * .68,
    aperture: bounds
      ? `inset(${Math.max(0, bounds.top)}px ${Math.max(0, viewport.width - bounds.right)}px ${Math.max(0, viewport.height - bounds.bottom)}px ${Math.max(0, bounds.left)}px)`
      : 'inset(38% 25% 38% 25%)',
  }
}

export function kineticTransition(stage, origin, opening, display, done, lite, betweenPoems = false) {
  const group = origin.type.cloneNode(true)
  if (lite) [...group.children].slice(3).forEach((line) => line.remove())
  const lines = Array.from(group.children)
  const { x, y, centerX, centerY, viewport, aperture } = origin
  const dx = viewport.width / 2 - centerX
  const dy = viewport.height / 2 - centerY
  stage.dataset.coverTone = origin.tone
  stage.dataset.coverPoem = origin.id
  stage.replaceChildren(group)
  gsap.set(group, {
    left: x, top: y, fontSize: origin.fontSize, lineHeight: origin.lineHeight,
    transformOrigin: `${centerX - x}px ${centerY - y}px`,
    scale: opening ? 1 : 2.7, rotate: opening ? 0 : -90,
    x: opening ? 0 : dx, y: opening ? 0 : dy,
  })
  gsap.set(lines, { x: opening ? '0%' : '-200%', opacity: opening ? restOpacity : 0 })
  gsap.set(stage, { visibility: 'visible', pointerEvents: 'auto', clipPath: opening ? aperture : passed })

  const timeline = gsap.timeline({
    onComplete: () => {
      clearKinetic(stage)
      done()
    },
  })

  if (opening) {
    timeline.to(stage, { clipPath: full, duration: .83, ease: 'power3.inOut' }, 0)
      .to(group, { duration: 1.4, ease: 'power2.inOut', scale: 2.7, rotate: -90, x: dx, y: dy }, 0)
      .to(lines, {
        keyframes: [
          { x: '20%', duration: 1, ease: 'power1.inOut' },
          { x: '-200%', duration: 1.5, ease: 'power1.in' },
        ],
        stagger: 0.04,
      }, 0)
      .to(lines, {
        keyframes: [
          { opacity: 1, duration: 1, ease: 'power1.in' },
          { opacity: 0, duration: 1.5, ease: 'power1.in' },
        ],
      }, 0)
      .call(display, [], 1.59)
      .to(stage, { clipPath: passed, duration: .75, ease: 'power3.inOut' }, 1.93)
  } else {
    timeline.to(stage, { clipPath: full, duration: .5, ease: 'power3.inOut' }, 0)
      .to(group, { duration: 1.4, ease: 'power2.inOut', scale: 1, rotate: 0, x: 0, y: 0 }, 1.2)
      .to(lines, { duration: 2.3, ease: 'back', x: '0%', stagger: -0.04 }, 0)
      .to(lines, {
        keyframes: [
          { opacity: 1, duration: 1, ease: 'power1.in' },
          { opacity: restOpacity, duration: 1.5, ease: 'power1.in' },
        ],
      }, 0)
      .call(display, [], .55)
      .to(stage, { clipPath: aperture, duration: .83, ease: 'power3.inOut' }, 1.75)
  }
  return timeline.timeScale(betweenPoems ? 3.6 : lite ? 2.2 : 1.85)
}

export function clearKinetic(stage) {
  gsap.set(stage, { visibility: 'hidden', pointerEvents: 'none' })
  stage.replaceChildren()
  delete stage.dataset.coverPoem
}
