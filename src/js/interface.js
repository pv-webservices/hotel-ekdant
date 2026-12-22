const DRAWER_MS = 400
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
