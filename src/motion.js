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
  const photo = aperture.querySelector('img')
  gsap.set(brand, { autoAlpha: 0 })
  gsap.set(controls, { autoAlpha: 0, y: 7 })
  gsap.set(left, { xPercent: -108, autoAlpha: 0 })
  gsap.set(right, { xPercent: 108, autoAlpha: 0 })
  aperture.classList.add('is-expanded')
  const expanded = getComputedStyle(aperture).clipPath
  aperture.classList.remove('is-expanded')

  const timeline = gsap.timeline({ onComplete: complete })
  const [givenName, surname] = loader.querySelectorAll('.signature-stroke')
  timeline.to(givenName, { strokeDashoffset: 0, ease: 'none', duration: 1.02 })
  timeline.to(surname, { strokeDashoffset: 0, ease: 'none', duration: 1.48 })
  timeline.add(() => {
    const from = autograph.getBoundingClientRect()
    const to = brand.getBoundingClientRect()
    timeline.to(autograph, {
      x: to.x - from.x, y: to.y - from.y, scale: to.width / from.width,
      transformOrigin: '0 0', ease: 'power3.inOut', duration: 0.78,
    }, 2.5)
  }, 2.5)
  timeline.call(() => {
    if (photo.complete) return
    timeline.pause()
    const resume = () => { if (timeline.parent) timeline.play() }
    const timeout = setTimeout(resume, 2800)
    photo.decode().catch(() => {}).then(() => { clearTimeout(timeout); resume() })
  }, [], 3.27)
  timeline.set(loader, { autoAlpha: 0 }, 3.29)
  timeline.to(aperture, { clipPath: expanded, duration: 1.22, ease: 'power3.inOut' }, 3.29)
  timeline.set([left, right], { autoAlpha: 1 }, 4.76)
  timeline.to([left, right], { xPercent: 0, duration: 1.12, ease: 'power4.out' }, 4.76)
  timeline.to([brand, ...controls], { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 5.88)
  return timeline
}
