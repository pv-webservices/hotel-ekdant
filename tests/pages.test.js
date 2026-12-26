import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { travel } from '../site.config.js'
import { renderTokens } from '../templates/render.js'

const render = (page) => renderTokens(readFileSync(new URL(`../${page}.html`, import.meta.url), 'utf8'), page)
const pages = { index: render('index'), about: render('about') }

test('both pages show every travel time', () => {
  for (const [page, html] of Object.entries(pages)) {
    for (const { minutes, place } of travel) {
      assert.ok(html.includes(`<strong>${minutes} min</strong> <span>from ${place}`), `${page}: ${place}`)
    }
  }
})

test('no template tokens are left unfilled', () => {
  for (const html of Object.values(pages)) assert.doesNotMatch(html, /\{\{/)
})

test('every on-page link points at a section that exists', () => {
  const ids = Object.fromEntries(Object.entries(pages).map(([page, html]) =>
    [page, new Set([...html.matchAll(/\sid="([\w-]+)"/g)].map((match) => match[1]))]))
  for (const [page, html] of Object.entries(pages)) {
    for (const [, prefix, id] of html.matchAll(/<a[^>]*\shref="(\.\/)?#([\w-]+)"/g)) {
      const target = prefix ? 'index' : page
      assert.ok(ids[target].has(id), `${page}: broken link to #${id} on ${target}`)
    }
  }
})

test('the About link is marked as current only on the About page', () => {
  assert.match(pages.about, /href="\.\/about\.html" aria-current="page"/)
  assert.doesNotMatch(pages.index, /about\.html" aria-current/)
})
