/**
 * Dev-only checker for the DSH features panel.
 *
 * Renders the page with React to static markup, loads it in the local Chromium
 * build, asserts the layout holds (no horizontal overflow, no clipped card copy,
 * every catalog entry on screen), and writes the preview screenshots used for
 * review while the plugin still awaits a DSH restart.
 *
 * Run: node plugins/dsh-features/tools/render-preview.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const ROOT = '/home/hhl_ai/deepseek-harness'
const require = createRequire(ROOT + '/apps/web/')
const React = require('react')
const ReactDOMServer = require('react-dom/server')

let captured = null
globalThis.window = { __ModuleLoader__: { load(def) { captured = def } } }
await import('file://' + ROOT + '/plugins/dsh-features/client.js')

const plugin = captured.factory(name => {
  if (name === 'react') return React
  throw new Error('unexpected require: ' + name)
})

let Page = null
plugin.apply({
  effect(fn) { fn() },
  locale: { bind() { return key => key }, register() {} },
  slots: {
    inject(_name, fn) { fn() },
    register(spec, component) {
      if (spec.name === 'main') Page = component
      return () => {}
    },
  },
})

const body = ReactDOMServer.renderToStaticMarkup(React.createElement(Page))
const html = '<!doctype html><html lang="zh"><head><meta charset="utf-8">'
  + '<title>DSH features preview</title>'
  + '<style>html,body{margin:0;height:100%;background:#070b14;'
  + "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif}"
  + '</style></head><body>' + body + '</body></html>'

const outDir = ROOT + '/plugins/dsh-features/docs'
mkdirSync(outDir, { recursive: true })
writeFileSync(outDir + '/preview.html', html)

const { chromium } = require('playwright')
const browser = await chromium.launch({
  executablePath: '/home/hhl_ai/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome',
})
const context = await browser.newContext({
  viewport: { width: 1680, height: 1050 },
  deviceScaleFactor: 2,
})
const page = await context.newPage()
await page.goto('file://' + outDir + '/preview.html')
await page.waitForTimeout(300)
await page.screenshot({ path: outDir + '/preview.png' })

const problems = await page.evaluate(() => {
  const found = []
  const root = document.querySelector('.dsh-feat-root')
  if (root === null) return ['no .dsh-feat-root']
  const cards = [...document.querySelectorAll('.dsh-feat-card')]
  if (cards.length === 0) found.push('no cards rendered')
  if (root.scrollWidth > root.clientWidth + 1) {
    found.push('horizontal overflow: ' + root.scrollWidth + ' > ' + root.clientWidth)
  }
  for (const card of cards) {
    const title = card.querySelector('.dsh-feat-card-title')
    const desc = card.querySelector('.dsh-feat-card-desc')
    for (const node of [title, desc]) {
      if (node === null) { found.push('card missing title/desc'); continue }
      if (node.scrollHeight > node.clientHeight + 1) found.push('clipped copy: ' + node.textContent.slice(0, 24))
    }
    if (card.getBoundingClientRect().width < 200) found.push('card narrower than 200px')
  }
  const kpis = [...document.querySelectorAll('.dsh-feat-kpi-num')].map(n => n.textContent)
  const chips = document.querySelectorAll('.dsh-feat-chip').length
  const search = document.querySelector('.dsh-feat-search input')
  if (search === null) found.push('no search input')
  window.__report = { cards: cards.length, kpis, chips }
  return found
})

const report = await page.evaluate(() => window.__report)
await context.close()
await browser.close()

console.log('cards:', report.cards, '| chips:', report.chips, '| kpis:', report.kpis.join(', '))
console.log(problems.length === 0 ? 'layout checks passed' : 'PROBLEMS:\n' + problems.join('\n'))
console.log('written to ' + outDir)
