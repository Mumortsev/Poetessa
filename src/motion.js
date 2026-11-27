import gsap from 'gsap'

// ImageExpansionTypography, effects 1 and 3: capture the opened layout before animating.
// Here the aperture changes while the picture holds its original proportions.
export function playIntro(root, complete) {
  const loader = root.querySelector('.intro')
  const autograph = loader.querySelector('.intro__autograph')
  const brand = root.querySelector('.brand')
  const aperture = root.querySelector('.hero__mask')
  const controls = root.querySelectorAll('[data-hero-interface]')
  const left = root.querySelector('[data-hero-title="left"]')
  const right = root.querySelector('[data-hero-title="right"]')
  gsap.set(brand, { autoAlpha: 0 })
  gsap.set(controls, { autoAlpha: 0, y: 9 })
  gsap.set(left, { xPercent: -105 })
  gsap.set(right, { xPercent: 105 })
  aperture.classList.add('is-expanded')
  const expanded = getComputedStyle(aperture).clipPath
  aperture.classList.remove('is-expanded')

  const timeline = gsap.timeline({ onComplete: complete })
  const [givenName, surname] = loader.querySelectorAll('.signature-stroke')
  timeline.to(givenName, { strokeDashoffset: 0, ease: 'none', duration: 1.04 })
  timeline.to(surname, { strokeDashoffset: 0, ease: 'none', duration: 1.46 })
  timeline.add(() => {
    const from = autograph.getBoundingClientRect()
    const to = brand.getBoundingClientRect()
    gsap.set(autograph, {
      x: 0, y: 0, scale: 1, transformOrigin: '0 0',
    })
    timeline.to(autograph, {
      x: to.x - from.x, y: to.y - from.y, scale: to.width / from.width,
      ease: 'power3.inOut', duration: 0.85,
    }, 2.5)
  }, 2.5)
  timeline.to(loader, { '--veil': 0, duration: 0.65, ease: 'sine.inOut' }, 2.68)
  timeline.to(aperture, { clipPath: expanded, duration: 1.4, ease: 'sine.inOut' }, 2.68)
  timeline.set(brand, { autoAlpha: 1 }, 4.08)
  timeline.set(loader, { autoAlpha: 0 }, 4.08)
  timeline.to([left, right], { xPercent: 0, duration: 0.95, ease: 'power3.out' }, 4.08)
  timeline.to(controls, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 5.03)
  return timeline
}

// KineticTypePageTransition: grouped enlargement/rotation with independent line keyframes.
export function kineticTransition(curtain, entering, changePage, complete) {
  const group = curtain.querySelector('.kinetic__type')
  const lines = curtain.querySelectorAll('.kinetic__line')
  const timeline = gsap.timeline({ onComplete: complete })
  timeline.set(curtain, { visibility: 'visible', pointerEvents: 'auto' })
  timeline.fromTo(curtain, { clipPath: 'inset(0 0 100% 0)' }, {
    clipPath: 'inset(0 0 0% 0)', duration: 0.38, ease: 'power2.inOut',
  }, 0)
  timeline.fromTo(group, { scale: entering ? 1 : 2.2, rotation: entering ? 0 : -24 }, {
    scale: entering ? 2.2 : 1, rotation: entering ? -24 : 0, duration: 1.13, ease: 'power2.inOut',
  }, 0)
  timeline.fromTo(lines, { xPercent: entering ? -5 : -125 }, {
    keyframes: [
      { xPercent: entering ? 14 : 10, duration: 0.45, ease: 'power1.inOut' },
      { xPercent: entering ? -125 : 0, duration: 0.55, ease: 'power2.inOut' },
    ],
    stagger: entering ? 0.035 : -0.035,
  }, 0.04)
  timeline.call(changePage, [], 0.46)
  timeline.to(curtain, {
    clipPath: 'inset(100% 0 0 0)', duration: 0.55, ease: 'power2.inOut',
  }, 0.66)
  timeline.set(curtain, { visibility: 'hidden', pointerEvents: 'none' })
  return timeline
}

// TextCharacterAnimations: masked, staggered rises, restored to native text after playback.
export function revealStanza(stanza, complete) {
  const chars = stanza.querySelectorAll('.verse-char')
  return gsap.fromTo(chars, { yPercent: 120 }, {
    yPercent: 0, duration: 0.68, ease: 'expo.out', stagger: { amount: 0.48 }, onComplete: complete,
  })
}
