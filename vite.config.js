import path from 'node:path'
import { defineConfig } from 'vite'
import { renderTokens } from './templates/render.js'

const siteContent = () => ({
  name: 'site-content',
  transformIndexHtml: {
    order: 'pre',
    handler: (html, { filename }) => renderTokens(html, path.basename(filename, '.html')),
  },
})

export default defineConfig({
  base: './',
  // "public" holds the client's full-size originals, which must not be shipped.
  // Files copied as-is into the build live in "static".
  publicDir: 'static',
  plugins: [siteContent()],
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: { input: ['index.html', 'about.html'] },
  },
})
