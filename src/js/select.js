// Replaces a native <select> with a themed listbox (WAI-ARIA select-only combobox).
// The original <select> stays in the form as the value holder, so without scripts
// the native control still works.

const TYPEAHEAD_RESET_MS = 600
const LIST_GAP = 24

function buildParts(select, label) {
  const button = document.createElement('button')
  button.type = 'button'
  button.id = `${select.id}-button`
  button.className = 'field__control select__button'
  button.innerHTML = '<span class="select__value"></span><svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg>'

  const list = document.createElement('ul')
  list.id = `${select.id}-list`
  list.className = 'select__list'
  list.hidden = true

  label.id ||= `${select.id}-label`
  const attributes = {
    role: 'combobox', 'aria-haspopup': 'listbox', 'aria-expanded': 'false',
    'aria-controls': list.id, 'aria-labelledby': `${label.id} ${button.id}`,
  }
  Object.entries(attributes).forEach(([key, value]) => button.setAttribute(key, value))
  list.setAttribute('role', 'listbox')
  list.setAttribute('aria-labelledby', label.id)

  const options = [...select.options].map((option, i) => {
    const item = document.createElement('li')
    item.id = `${select.id}-option-${i}`
    item.className = 'select__option'
    item.setAttribute('role', 'option')
    item.textContent = option.text
    list.append(item)
    return item
  })
  return { button, list, options }
}

function enhance(select) {
  const field = select.closest('.field')
  const label = field.querySelector('label')
  const { button, list, options } = buildParts(select, label)
  let active = select.selectedIndex
  let typed = ''
  let typedTimer

  const isOpen = () => !list.hidden

  const setActive = (index) => {
    active = Math.max(0, Math.min(options.length - 1, index))
    options.forEach((option, i) => option.classList.toggle('is-active', i === active))
    button.setAttribute('aria-activedescendant', options[active].id)
    options[active].scrollIntoView({ block: 'nearest' })
  }

  const render = () => {
    button.querySelector('.select__value').textContent = select.options[select.selectedIndex].text
    options.forEach((option, i) => option.setAttribute('aria-selected', String(i === select.selectedIndex)))
  }

  const open = () => {
    button.focus() // Safari doesn't focus buttons on click, and closing relies on blur
    list.hidden = false
    button.setAttribute('aria-expanded', 'true')
    const buttonBox = button.getBoundingClientRect()
    const spaceBelow = window.innerHeight - buttonBox.bottom - LIST_GAP
    list.classList.toggle('select__list--up', spaceBelow < list.offsetHeight && buttonBox.top > list.offsetHeight + LIST_GAP)
    field.classList.toggle('field--right', buttonBox.left > window.innerWidth / 3)
    setActive(select.selectedIndex)
  }

  const close = () => {
    list.hidden = true
    button.setAttribute('aria-expanded', 'false')
    button.removeAttribute('aria-activedescendant')
  }

  const choose = (index) => {
    select.selectedIndex = index
    select.dispatchEvent(new Event('change', { bubbles: true }))
    close()
  }

  const typeahead = (key) => {
    clearTimeout(typedTimer)
    typedTimer = setTimeout(() => { typed = '' }, TYPEAHEAD_RESET_MS)
    typed += key.toLowerCase()
    const match = options.findIndex((option) => option.textContent.toLowerCase().startsWith(typed))
    if (match < 0) return
    if (!isOpen()) open()
    setActive(match)
  }

  const openKeys = {
    ArrowDown: () => setActive(active + 1),
    ArrowUp: () => setActive(active - 1),
    Home: () => setActive(0),
    End: () => setActive(options.length - 1),
    Enter: () => choose(active),
    ' ': () => choose(active),
    Escape: close,
  }

  button.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      if (isOpen()) choose(active)
      return
    }
    if (isOpen() && openKeys[event.key]) {
      event.preventDefault()
      openKeys[event.key]()
    } else if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      open()
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      typeahead(event.key)
    }
  })
  button.addEventListener('click', () => (isOpen() ? close() : open()))
  button.addEventListener('blur', close)
  // Keep focus on the button, otherwise blur closes the list before the click lands
  list.addEventListener('mousedown', (event) => event.preventDefault())
  options.forEach((option, i) => {
    option.addEventListener('click', () => choose(i))
    option.addEventListener('pointermove', () => { if (active !== i) setActive(i) })
  })
  select.addEventListener('change', render)

  label.htmlFor = button.id
  select.hidden = true
  select.after(button, list)
  render()
}

export const initSelects = () => document.querySelectorAll('[data-select]').forEach(enhance)
