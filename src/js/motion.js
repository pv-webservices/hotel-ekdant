const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

/** Runs `update` once per frame while scrolling, only when `element` is near the screen */
function onScrollNear(element, update) {
  let isNear = false
  let isQueued = false
  const run = () => { isQueued = false; update() }
  const queue = () => {
    if (!isNear || isQueued) return
    isQueued = true
    requestAnimationFrame(run)
  }
  new IntersectionObserver(([entry]) => {
    isNear = entry.isIntersecting
    queue()
  }, { rootMargin: '20% 0px' }).observe(element)
  window.addEventListener('scroll', queue, { passive: true })
  window.addEventListener('resize', queue)
}

export function initReveals() {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      target.classList.add('is-seen')
      observer.unobserve(target)
    })
  }, { rootMargin: '0px 0px -12% 0px' })
  document.querySelectorAll('[data-reveal], [data-curtain]').forEach((element) => observer.observe(element))
}

/** Street to room: each photo zooms forward, then gives way to the next one */
export function initWalk() {
  const ZOOM = 0.22
  const FADE_START = 0.72
  const section = document.querySelector('[data-walk]')
  if (!section || reducedMotion.matches) return
  section.classList.add('is-live')

  const frames = [...section.querySelectorAll('.walk__frame')]
  const steps = [...section.querySelectorAll('.walk__step')]
  const lastIndex = frames.length - 1
  frames.forEach((frame, i) => { frame.style.zIndex = String(frames.length - i) })

  const travel = () => section.offsetHeight - section.querySelector('.walk__stage').offsetHeight

  const update = () => {
    const headerOffset = parseFloat(getComputedStyle(section.querySelector('.walk__stage')).top)
    const progress = clamp((headerOffset - section.getBoundingClientRect().top) / travel())
    const position = progress * frames.length

    frames.forEach((frame, i) => {
      const local = clamp(position - i)
      const opacity = i === lastIndex ? 1 : 1 - clamp((local - FADE_START) / (1 - FADE_START))
      frame.style.transform = `scale(${1 + local * ZOOM})`
      frame.style.opacity = String(opacity)
      frame.style.visibility = opacity === 0 ? 'hidden' : 'visible'
    })
    const current = Math.min(lastIndex, Math.floor(position + (1 - FADE_START) / 2))
    steps.forEach((step, i) => {
      step.classList.toggle('is-now', i === current)
      step.classList.toggle('is-past', i < current)
      step.firstElementChild.setAttribute('aria-current', i === current ? 'step' : 'false')
    })
  }

  steps.forEach((step, i) => {
    step.firstElementChild.addEventListener('click', () => {
      const start = section.offsetTop - parseFloat(getComputedStyle(section.querySelector('.walk__stage')).top)
      window.scrollTo({ top: start + ((i + 0.25) / frames.length) * travel(), behavior: 'smooth' })
    })
  })
  onScrollNear(section, update)
  update()
}

/** Painted backgrounds move a little slower than the page, which gives them depth */
export function initScenes() {
  const TRAVEL = 7 // percent of the image height; .scene img leaves this much spare in CSS
  if (reducedMotion.matches) return
  document.querySelectorAll('.scene:not(.scene--follow) img').forEach((image) => {
    const box = image.closest('.scene')
    onScrollNear(box, () => {
      const { top, height } = box.getBoundingClientRect()
      const progress = clamp((window.innerHeight - top) / (window.innerHeight + height))
      image.style.transform = `translate3d(0, ${((progress - 0.5) * TRAVEL).toFixed(2)}%, 0)`
    })
  })
}

/** The Devanagari name slides slowly sideways behind the story */
export function initDrift() {
  if (reducedMotion.matches) return
  document.querySelectorAll('[data-drift]').forEach((element) => {
    const parent = element.parentElement
    onScrollNear(parent, () => {
      const box = parent.getBoundingClientRect()
      const progress = clamp((window.innerHeight - box.top) / (window.innerHeight + box.height))
      element.style.transform = `translate3d(${(4 - progress * 22).toFixed(2)}%, 0, 0)`
    })
  })
}
