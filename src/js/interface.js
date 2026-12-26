const DRAWER_MS = 550 // matches the .drawer transition in overlays.css
const LANTERNS = new URL('../assets/img/scene-lanterns-900.webp', import.meta.url).href
const COPIED_MS = 2200

export const lockScroll = (locked) => document.documentElement.classList.toggle('is-locked', locked)

export function initDrawer() {
  const drawer = document.querySelector('[data-drawer]')
  const opener = document.querySelector('[data-drawer-open]')
  let closing

  const open = () => {
    clearTimeout(closing)
    if (!drawer.open) drawer.showModal()
    lockScroll(true)
    requestAnimationFrame(() => drawer.classList.add('is-open'))
  }
  const close = () => {
    drawer.classList.remove('is-open')
    lockScroll(false)
    closing = setTimeout(() => drawer.close(), DRAWER_MS)
  }

  opener.addEventListener('click', open)
  // Fetch the drawer's picture early, so it is there the moment the panel slides in
  window.addEventListener('load', () => {
    if (window.matchMedia('(max-width: 899px)').matches) new Image().src = LANTERNS
  })
  drawer.querySelector('[data-drawer-close]').addEventListener('click', close)
  drawer.addEventListener('cancel', (event) => { event.preventDefault(); close() })
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) close()
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    event.preventDefault()
    close()
    document.querySelector(link.hash).scrollIntoView()
    history.replaceState(null, '', link.hash)
  })
  // The drawer is a small-screen menu; close it if the window grows
  window.matchMedia('(min-width: 900px)').addEventListener('change', (event) => {
    if (event.matches && drawer.open) close()
  })
}

/** The logo plaque tucks in once the contact strip has scrolled away */
export function initHeader() {
  const header = document.querySelector('.header')
  new IntersectionObserver(([entry]) => header.classList.toggle('is-stuck', !entry.isIntersecting))
    .observe(document.querySelector('.topbar'))
}

/** "Check my dates" on a room preselects that room in the enquiry form */
export function initRoomLinks() {
  const select = document.querySelector('#room')
  document.querySelectorAll('[data-pick-room]').forEach((link) => {
    link.addEventListener('click', () => {
      select.value = link.dataset.pickRoom
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
  })
}

export function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((button) => {
    const label = button.textContent
    button.setAttribute('aria-live', 'polite')
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy)
        button.textContent = 'Address copied'
      } catch {
        button.textContent = 'Couldn’t copy. Press and hold the address instead.'
      }
      setTimeout(() => { button.textContent = label }, COPIED_MS)
    })
  })
}
