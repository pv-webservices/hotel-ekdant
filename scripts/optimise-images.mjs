// Turns the client's originals in "public/FabHotel Ekdant" into responsive WebP
// files in src/assets/img, plus the logo, favicon and share image.
// Originals are never modified. Run with: npm run images
import { mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const SOURCE_DIR = 'public/FabHotel Ekdant'
const GENERATED_DIR = 'source-generated'
const IMAGE_DIR = 'src/assets/img'
const BRAND_DIR = 'src/assets/brand'
const STATIC_DIR = 'static'
const QUALITY = 76

const FULL_BLEED = [900, 1400, 2000]
const CARD = [240, 640, 1080, 1600]
const DETAIL = [480, 900]
const HERO = [640, 980]
const HERO_WIDE = [900, 1300]

/** crop is { left, top, width, height } in source pixels */
const photos = [
  // Hero slides sit behind the carved gold arch, which hides the cut-off banquet sign at the top
  { from: 'Entrane.jpg', to: 'hero-gate', widths: HERO, crop: { left: 500, top: 0, width: 980, height: 1225 } },
  { from: 'Room 4_6.jpg', to: 'hero-family', widths: HERO, crop: { left: 860, top: 100, width: 1100, height: 1233 } },
  { from: 'evening.png', to: 'hero-evening', widths: HERO, dir: GENERATED_DIR, crop: { left: 60, top: 0, width: 1000, height: 1000 } },
  // Wider crops of the same three photos for desktop
  { from: 'Entrane.jpg', to: 'hero-gate-wide', widths: HERO_WIDE, crop: { left: 345, top: 45, width: 1300, height: 910 } },
  { from: 'Room 4_6.jpg', to: 'hero-family-wide', widths: HERO_WIDE, crop: { left: 290, top: 143, width: 1700, height: 1190 } },
  { from: 'evening.png', to: 'hero-evening-wide', widths: HERO_WIDE, dir: GENERATED_DIR, crop: { left: 40, top: 0, width: 1130, height: 790 } },
  // Arrival walk
  { from: 'Facade1.jpg', to: 'street', widths: FULL_BLEED },
  { from: 'Stair3.jpg', to: 'stairs', widths: FULL_BLEED },
  { from: 'reception3.jpg', to: 'reception', widths: FULL_BLEED },
  { from: 'coridoor2.jpg', to: 'corridor', widths: FULL_BLEED },
  { from: 'Room 1_3.jpg', to: 'arrive-room', widths: FULL_BLEED },
  // Close-ups cropped from the room and lobby photos
  { from: 'Room 4_5.jpg', to: 'detail-table', widths: DETAIL, crop: { left: 330, top: 420, width: 900, height: 640 } },
  { from: 'Room 4_7.jpg', to: 'detail-bath', widths: DETAIL, crop: { left: 1010, top: 10, width: 980, height: 1310 } },
  { from: 'Room 1_5.jpg', to: 'detail-art', widths: DETAIL, crop: { left: 1175, top: 60, width: 740, height: 900 } },
  { from: 'coridoor2.jpg', to: 'detail-lamps', widths: DETAIL, crop: { left: 520, top: 40, width: 960, height: 700 } },
  { from: 'reception3.jpg', to: 'detail-ganesha', widths: DETAIL, crop: { left: 480, top: 0, width: 530, height: 530 } },
  // Rooms
  ...Object.entries({ 1: [1, 2, 3, 4, 5], 2: [1, 2, 3, 6], 3: [1, 2, 3, 4], 4: [1, 2, 3, 4, 5, 6, 7] })
    .flatMap(([room, shots]) => shots.map((shot) => ({
      from: `Room ${room}_${shot}.jpg`,
      to: `room-${room}-${shot}`,
      widths: CARD,
    }))),
  // Generated with Codex (see README); skipped until the files exist
  { from: 'ganesha.png', to: 'ganesha', widths: [640, 1024], dir: GENERATED_DIR },
  { from: 'evening.png', to: 'evening', widths: [900, 1536], dir: GENERATED_DIR },
  { from: 'evening.png', to: 'evening-tall', widths: [480, 760], dir: GENERATED_DIR, crop: { left: 60, top: 60, width: 760, height: 950 } },
  { from: 'scene-lanterns.png', to: 'scene-lanterns', widths: [900], dir: GENERATED_DIR },
  // Painted section backgrounds: the full picture, plus a 640px-wide slice for phones.
  // The number is the left edge of the slice, chosen to keep the main subject.
  ...Object.entries({ dawn: 470, courtyard: 448, jali: 0, garden: 896, shrine: 896, dusk: 850, welcome: 880 })
    .flatMap(([name, left]) => [
      { from: `scene-${name}.png`, to: `scene-${name}`, widths: [1536], dir: GENERATED_DIR },
      { from: `scene-${name}.png`, to: `scene-${name}-tall`, widths: [640], dir: GENERATED_DIR, crop: { left, top: 0, width: 640, height: 1024 } },
    ]),
  { from: 'silk.png', to: 'silk', widths: [1000], dir: GENERATED_DIR, crop: { left: 0, top: 0, width: 1133, height: 704 } },
]

const CONCURRENCY = 4

const modifiedAt = (file) => stat(file).then((info) => info.mtimeMs, () => null)

/** True when every output is newer than its source, so the photo can be skipped */
async function isFresh(sourceTime, outputs) {
  const times = await Promise.all(outputs.map(modifiedAt))
  return times.every((time) => time !== null && time > sourceTime)
}

async function processPhoto({ from, to, widths, crop, dir = SOURCE_DIR }) {
  const file = path.join(dir, from)
  const sourceTime = await modifiedAt(file)
  if (sourceTime === null) {
    console.warn(`skip ${file} (not found)`)
    return
  }
  const output = (width) => path.join(IMAGE_DIR, `${to}-${width}.webp`)
  if (!process.argv.includes('--force') && await isFresh(sourceTime, widths.map(output))) return

  const base = crop ? sharp(file).rotate().extract(crop) : sharp(file).rotate()
  const buffer = await base.toBuffer()
  await Promise.all(widths.map((width) =>
    sharp(buffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 5 })
      .toFile(output(width))))
}

/** Cuts the flat blue opening out of the generated gold arch, leaving a transparent frame */
async function processArch(name, widths) {
  const file = path.join(GENERATED_DIR, `${name}.png`)
  if (await modifiedAt(file) === null) return
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const BLUE_START = 12
  const BLUE_FULL = 90
  const pixels = Buffer.from(data)
  for (let i = 0; i < pixels.length; i += 4) {
    // Gold always has more red than blue, so any excess of blue is the backdrop
    const excess = pixels[i + 2] - Math.max(pixels[i], pixels[i + 1])
    if (excess <= BLUE_START) continue
    pixels[i + 3] = Math.round(255 * (1 - Math.min(1, (excess - BLUE_START) / (BLUE_FULL - BLUE_START))))
    pixels[i + 2] = Math.min(pixels[i], pixels[i + 1]) // remove the blue fringe
  }
  const frame = await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()
  await Promise.all(widths.map((width) => sharp(frame).resize({ width })
    .webp({ quality: QUALITY, alphaQuality: 90, effort: 5 })
    .toFile(path.join(IMAGE_DIR, `${name}-${width}.webp`))))
}

async function processBrand() {
  const source = path.join(SOURCE_DIR, 'website-logo.png')
  await sharp(source).trim().resize({ width: 720 }).webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(BRAND_DIR, 'logo.webp'))

  // Favicon: the "E" from the logo on the logo's own yellow
  const scale = 2904 / 1000
  const mark = await sharp(source)
    .extract({
      left: Math.round(56 * scale), top: Math.round(152 * scale),
      width: Math.round(224 * scale), height: Math.round(262 * scale),
    })
    .resize({ height: 380 }).toBuffer()
  const icon = await sharp({ create: { width: 512, height: 512, channels: 4, background: '#F7BC00' } })
    .composite([{ input: mark, gravity: 'centre' }]).png().toBuffer()
  await sharp(icon).resize(48).png().toFile(path.join(STATIC_DIR, 'favicon.png'))
  await sharp(icon).resize(180).png().toFile(path.join(STATIC_DIR, 'apple-touch-icon.png'))

  await sharp(path.join(SOURCE_DIR, 'Entrane.jpg'))
    .extract({ left: 0, top: 150, width: 2000, height: 1050 })
    .resize(1200, 630).jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(STATIC_DIR, 'share.jpg'))
}

await Promise.all([IMAGE_DIR, BRAND_DIR, STATIC_DIR].map((dir) => mkdir(dir, { recursive: true })))
const queue = [...photos]
const worker = async () => {
  for (let photo = queue.shift(); photo; photo = queue.shift()) await processPhoto(photo)
}
await Promise.all([processBrand(), processArch('arch-desktop', [900, 1536]), processArch('arch-mobile', [480, 1024]), ...Array.from({ length: CONCURRENCY }, worker)])
console.log('Images ready')
