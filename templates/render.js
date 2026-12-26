// Build-time HTML helpers. Output is plain static HTML, so the content is
// there for search engines and visitors before any script runs.
import { readFileSync } from 'node:fs'
import { arrival, details, rooms, site, travel } from '../site.config.js'

const WIDTHS = { full: [900, 1400, 2000], card: [640, 1080, 1600] }
const IMAGE_PATH = '/src/assets/img'

const escapeHtml = (text) => text
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

export const whatsappLink = (message) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`

function image({ name, alt, set, sizes, ratio = [2000, 1333], attrs = '' }) {
  const srcset = WIDTHS[set].map((w) => `${IMAGE_PATH}/${name}-${w}.webp ${w}w`).join(', ')
  return `<img src="${IMAGE_PATH}/${name}-${WIDTHS[set][1]}.webp" srcset="${srcset}" sizes="${sizes}"
    width="${ratio[0]}" height="${ratio[1]}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" ${attrs}>`
}

const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`

function roomCard(room) {
  const slides = room.photos.map(([name, alt], i) => `
    <li class="gallery__slide">
      <button type="button" class="gallery__open" data-zoom="${i}" aria-label="Enlarge photo: ${escapeHtml(alt)}">
        ${image({ name, alt, set: 'card', sizes: '(min-width: 900px) 62vw, 100vw' })}
      </button>
    </li>`).join('')
  const thumbs = room.photos.map(([name], i) => `
    <li><button type="button" data-thumb="${i}" aria-label="Show photo ${i + 1} of ${room.photos.length}">
      <img src="${IMAGE_PATH}/${name}-240.webp" width="240" height="160" alt="" loading="lazy" decoding="async">
    </button></li>`).join('')
  const facts = room.facts.map((fact) => `<li>${fact}</li>`).join('')
  const rateLink = whatsappLink(`Hello ${site.name}, what is today’s rate for the ${room.name}?`)

  return `
  <article class="room" data-gallery>
    <div class="gallery" data-curtain>
      <ul class="gallery__track" tabindex="0" aria-label="Photos of the ${room.name}">${slides}</ul>
    </div>
    <div class="room__controls">
      <ul class="room__thumbs">${thumbs}</ul>
      <div class="pager">
        <p class="pager__count" aria-live="polite"><strong data-count>1</strong> of ${room.photos.length}</p>
        <span class="pager__line" aria-hidden="true"></span>
        <button type="button" class="pager__btn" data-prev aria-label="Previous photo">${icon('back')}</button>
        <button type="button" class="pager__btn" data-next aria-label="Next photo">${icon('next')}</button>
      </div>
    </div>
    <div class="room__body">
      <h3>${room.name}</h3>
      <p>${room.text}</p>
      <ul class="room__facts">${facts}</ul>
      <div class="room__actions">
        <a class="btn btn--crimson" href="${rateLink}" target="_blank" rel="noopener">${icon('whatsapp')}Ask today’s rate</a>
        <a class="text-link" href="#book" data-pick-room="${room.name}">Check my dates</a>
      </div>
    </div>
  </article>`
}

const detailTiles = () => details.map(({ photo, text, alt, size }) => `
  <li class="detail detail--${photo}" data-reveal>
    <div class="detail__photo"><img src="${IMAGE_PATH}/detail-${photo}-480.webp" srcset="${IMAGE_PATH}/detail-${photo}-480.webp 480w, ${IMAGE_PATH}/detail-${photo}-900.webp ${Math.min(size[0], 900)}w"
      sizes="(min-width: 900px) 36vw, 50vw" width="${size[0]}" height="${size[1]}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"></div>
    <p>${text}</p>
  </li>`).join('')

const arrivalFrames = () => arrival.map((step) => `
  <li class="walk__frame">
    ${image({ name: step.photo, alt: step.alt, set: 'full', sizes: '(min-width: 900px) 64vw, 135vw', attrs: `style="object-position:${step.focus}"` })}
    <div class="walk__inline"><h3>${step.title}</h3><p>${step.text}</p></div>
  </li>`).join('')

const arrivalSteps = () => arrival.map((step, i) => `
  <li class="walk__step" data-step="${i}">
    <button type="button" class="walk__jump"><span>${step.label}</span></button>
    <div class="walk__caption"><h3>${step.title}</h3><p>${step.text}</p></div>
  </li>`).join('')

/** Travel times as large figures along a gold route line */
const travelRoute = () => `<ul class="route">${travel.map(({ minutes, place, icon: name }) => `
  <li class="route__stop" data-reveal>
    <span class="route__mark"><svg aria-hidden="true"><use href="#i-${name}"/></svg></span>
    <p><strong>${minutes} min</strong> <span>from ${place}</span></p>
  </li>`).join('')}</ul>`

const travelList = () => `<ul class="travel-list">${travel.map(({ minutes, place, icon: name }) => `
  <li><svg aria-hidden="true"><use href="#i-${name}"/></svg><span><strong>${minutes} min</strong> from ${place}</span></li>`).join('')}</ul>`

/** Painted background: a wide crop for desktop, a tall one for phones */
const scene = (name, modifier = '') => `<div class="scene ${modifier}" aria-hidden="true">
  <picture>
    <source media="(max-width: 899px)" srcset="${IMAGE_PATH}/scene-${name}-tall-640.webp">
    <img src="${IMAGE_PATH}/scene-${name}-1536.webp" width="1536" height="1024" alt="" ${name === 'welcome' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  </picture>
</div>`

/** Room tiles for the About page, each using the room's first photo */
const roomTiles = () => rooms.map(({ name, text, photos: [[photo, alt]] }) => `
  <li class="room-tile" data-reveal>
    <a href="./#rooms">
      ${image({ name: photo, alt, set: 'card', sizes: '(min-width: 900px) 44vw, 100vw' })}
      <h3>${name}</h3>
      <p>${text}</p>
    </a>
  </li>`).join('')

const roomOptions = () => rooms.map((room) => `<option>${room.name}</option>`).join('')

function structuredData() {
  const { address } = site
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: site.name,
    telephone: site.phones.map((phone) => phone.dial),
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${address.street}, ${address.landmark}`,
      addressLocality: address.locality,
      addressRegion: address.region,
      postalCode: address.postcode,
      addressCountry: 'IN',
    },
    amenityFeature: ['Free Wi-Fi', 'Air conditioning', 'Family rooms', 'Rooms available 24/7']
      .map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
  })}</script>`
}

const mapQuery = encodeURIComponent(
  `${site.name}, Sector 13, Khanda Colony, ${site.address.locality}, ${site.address.region} ${site.address.postcode}`)

const SCENES = ['dawn', 'courtyard', 'jali', 'garden', 'shrine', 'dusk', 'welcome']

const tokens = {
  ...Object.fromEntries(SCENES.map((name) => [`SCENE_${name.toUpperCase()}`, scene(name)])),
  SCENE_JALI_FOLLOW: scene('jali', 'scene--follow'),
  TRAVEL_ROUTE: travelRoute(),
  TRAVEL_LIST: travelList(),
  ROOM_TILES: roomTiles(),
  PHONE_1: site.phones[0].display,
  PHONE_1_DIAL: site.phones[0].dial,
  PHONE_2: site.phones[1].display,
  PHONE_2_DIAL: site.phones[1].dial,
  EMAIL: site.email,
  WHATSAPP_NUMBER: site.whatsapp,
  WHATSAPP_LINK: whatsappLink(`Hello ${site.name}, I would like to book a room.`),
  STREET: site.address.street,
  LANDMARK: site.address.landmark,
  AREA: `${site.address.locality}, ${site.address.region} ${site.address.postcode}`,
  MAP_EMBED: `https://www.google.com/maps?q=${mapQuery}&amp;z=16&amp;output=embed`,
  DIRECTIONS: `https://www.google.com/maps/dir/?api=1&amp;destination=${mapQuery}`,
  YEAR: String(new Date().getFullYear()),
  ROOMS: rooms.map(roomCard).join(''),
  ROOM_OPTIONS: roomOptions(),
  DETAILS: detailTiles(),
  WALK_FRAMES: arrivalFrames(),
  WALK_STEPS: arrivalSteps(),
  STRUCTURED_DATA: structuredData(),
}

/** Links to homepage sections need "./" in front of the hash on every other page */
const pageTokens = (page) => ({
  HOME: page === 'index' ? '' : './',
  ABOUT_CURRENT: page === 'about' ? ' aria-current="page"' : '',
})

const readPartial = (name) => readFileSync(new URL(`./partials/${name}.html`, import.meta.url), 'utf8')

export function renderTokens(html, page = 'index') {
  const values = { ...tokens, ...pageTokens(page) }
  return html
    .replace(/\{\{> ([\w-]+)\}\}/g, (match, name) => readPartial(name))
    .replace(/\{\{(\w+)\}\}/g, (match, key) => {
      if (!(key in values)) throw new Error(`Unknown template token ${match}`)
      return values[key]
    })
}
