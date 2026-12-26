import { lockScroll } from './interface.js'

function initCarousel(root, onZoom) {
  const track = root.querySelector('.gallery__track')
  const slides = [...track.children]
  const count = root.querySelector('[data-count]')
  const prev = root.querySelector('[data-prev]')
  const next = root.querySelector('[data-next]')
  const thumbs = [...root.querySelectorAll('[data-thumb]')]
  let index = 0

  const render = () => {
    thumbs.forEach((thumb, i) => thumb.setAttribute('aria-current', String(i === index)))
    count.textContent = String(index + 1)
    prev.disabled = index === 0
    next.disabled = index === slides.length - 1
  }
  const goTo = (target, behavior = 'smooth') =>
    track.scrollTo({ left: target * track.clientWidth, behavior })

  prev.addEventListener('click', () => goTo(index - 1))
  next.addEventListener('click', () => goTo(index + 1))
  thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => goTo(i)))
  track.addEventListener('scroll', () => {
    const current = Math.round(track.scrollLeft / track.clientWidth)
    if (current === index) return
    index = current
    render()
  }, { passive: true })
  track.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-zoom]')
    if (!trigger) return
    const photos = slides.map((slide) => slide.querySelector('img'))
    onZoom(photos, Number(trigger.dataset.zoom), (target) => goTo(target, 'instant'))
  })
  render()
}

function initZoom() {
  const dialog = document.querySelector('[data-zoom-dialog]')
  const image = dialog.querySelector('.zoom__img')
  const caption = dialog.querySelector('.zoom__caption')
  let photos = []
  let index = 0
  let syncCarousel = () => {}

  const show = (target) => {
    index = (target + photos.length) % photos.length
    const { srcset, src, alt } = photos[index]
    Object.assign(image, { sizes: '100vw', srcset, src, alt })
    caption.textContent = alt
  }

  dialog.querySelector('[data-zoom-prev]').addEventListener('click', () => show(index - 1))
  dialog.querySelector('[data-zoom-next]').addEventListener('click', () => show(index + 1))
  dialog.querySelector('[data-zoom-close]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1)
    if (event.key === 'ArrowRight') show(index + 1)
  })
  dialog.addEventListener('close', () => {
    lockScroll(false)
    syncCarousel(index)
  })

  return (newPhotos, start, sync) => {
    photos = newPhotos
    syncCarousel = sync
    show(start)
    dialog.showModal()
    lockScroll(true)
  }
}

export function initGalleries() {
  const galleries = document.querySelectorAll('[data-gallery]')
  if (galleries.length === 0) return
  const openZoom = initZoom()
  galleries.forEach((root) => initCarousel(root, openZoom))
}
