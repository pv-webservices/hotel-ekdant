# Hotel Ekdant website

A fast static site built with Vite. No framework, no backend.

| Command | What it does |
| --- | --- |
| `npm install` | Install once (needs Node 24) |
| `npm run dev` | Local preview with live reload |
| `npm run build` | Final site in `dist/`; upload the contents to any host |
| `npm run images` | Rebuild optimised photos (`npm run images -- --force` redoes all) |
| `npm test` | Checks for booking dates, messages and links |

## Where to change things

- **Phone, WhatsApp, email, address, travel times, rooms, arrival steps:** `site.config.js`
- **Page text and section order:** `index.html` (home) and `about.html` (About us)
- **Header, footer, menu, icons, closing section** (shared by both pages): `templates/partials/`
- **Section backgrounds:** `src/css/scenes.css`, pictures in `source-generated/scene-*.png`
- **Colours, fonts, sizes:** `src/css/tokens.css`
- **Photos:** the site uses the optimised copies in `src/assets/img`. The client's originals
  are not in this repository. To add or redo photos, put them back in `public/FabHotel Ekdant`,
  add an entry in `scripts/optimise-images.mjs`, then run `npm run images`.
- **Files copied as-is** (favicon, share image): `static/`

## Deploying on Vercel

Import this repository in Vercel and press **Deploy**. `vercel.json` already sets the build
command (`npm run build`) and output folder (`dist`); no environment variables are needed.
Every push to `main` redeploys the site.

## Generated images

`source-generated/` holds the pictures made with Codex: the Ganesha relief, the painted
gateway around the hero photos (`hero-gateway.png`; its flat blue opening is cut out by the image script), the maroon silk background, and the evening view of the façade (an edit
of the client's own `Facade1.jpg`). The `scene-*.png` paintings are the section backgrounds, which follow
one stay from dawn to night; they are illustrations, not pictures of the hotel. Everything else is the client's photography.

## At launch

Replace `./share.jpg` in the `og:image` tag of `index.html` with the full
`https://your-domain/share.jpg` address, so link previews work on WhatsApp and Facebook.
