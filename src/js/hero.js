const SLIDE_MS = 6000 // matches the "fill" animation in hero.css

/** Hero slideshow: labelled buttons, pause control, stops off screen and in hidden tabs */
export function initHero() {
  const hero = document.querySelector('[data-hero]')
  if (!hero) return
  const slides = [...hero.querySelectorAll('.hero__slide')]
  const tabs = [...hero.querySelectorAll('[data-slide]')]
  const pause = hero.querySelector('[data-pause]')
  let index = 0
  let timer
  let isOnScreen = true
  let isPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const schedule = () => {
    clearTimeout(timer)
    const isPlaying = !isPaused && isOnScreen && !document.hidden
    hero.classList.toggle('is-playing', isPlaying)
    if (isPlaying) timer = setTimeout(() => show(index + 1), SLIDE_MS)
  }

  const show = (target) => {
    index = (target + slides.length) % slides.length
    slides.forEach((slide, i) => slide.classList.toggle('is-on', i === index))
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)))
    schedule()
  }

  const renderPause = () => {
    pause.setAttribute('aria-label', isPaused ? 'Play slideshow' : 'Pause slideshow')
    pause.querySelector('use').setAttribute('href', isPaused ? '#i-play' : '#i-pause')
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)))
  pause.addEventListener('click', () => {
    isPaused = !isPaused
    renderPause()
    schedule()
  })
  document.addEventListener('visibilitychange', schedule)
  new IntersectionObserver(([entry]) => {
    isOnScreen = entry.isIntersecting
    schedule()
  }).observe(hero)

  renderPause()
  schedule()
}
