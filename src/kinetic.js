import gsap from 'gsap'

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

export function kineticTransition(stage, origin, opening, display, done) {
  const group = origin.type.cloneNode(true)
  const lines = [...group.querySelectorAll('.cover-art__line')]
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
      .call(display, [], 1.88)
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
      .call(display, [], .54)
      .to(stage, { clipPath: aperture, duration: .83, ease: 'power3.inOut' }, 1.75)
  }
  return timeline
}

export function clearKinetic(stage) {
  gsap.set(stage, { visibility: 'hidden', pointerEvents: 'none' })
  stage.replaceChildren()
  delete stage.dataset.coverPoem
}
