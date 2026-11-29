// Browser smoke test against `vite preview`. Run: npm run e2e
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const BASE = process.env.BASE || 'http://localhost:4173'
const SHOTS = process.env.SHOTS

;(async () => {
  const browser = await chromium.launch()
  const errors = []
  const counter = (page, want) =>
    page.waitForFunction((w) => document.querySelector('[data-testid=counter]')?.textContent.trim() === w, want, { timeout: 3000 })
      .catch(async () => assert.fail(`counter: wanted ${want}, got ${await page.getByTestId('counter').textContent()}`))
  const run = async (name, viewport, fn) => {
    const page = await browser.newPage({ viewport, deviceScaleFactor: SHOTS ? 2 : 1 })
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`))
    page.on('response', (r) => r.status() >= 400 && errors.push(`${name}: ${r.status()} ${r.url()}`))
    await fn(page)
    await page.close()
    console.log('ok', name)
  }

  await run('home', { width: 1440, height: 900 }, async (page) => {
    await page.goto(BASE + '/', { waitUntil: 'networkidle' })
    assert.equal(await page.locator('#work li').count(), 7)
    assert.equal(await page.getByText(/clients:/i).count(), 0)
    const sony = page.getByRole('link', { name: 'α Imaging Collective' })
    assert.equal(await sony.getAttribute('href'), 'https://alphauniverse.com/stories/the-alpha-imaging-collective/')
    assert.equal(await page.locator('a[href="https://www.linkedin.com/in/zachallia"]').count(), 2)
    assert.equal(await page.locator('a[href*="twitter.com"], a[href*="amzn.to"], a[href*="bhphotovideo"]').count(), 0)
    assert.equal(await page.locator('a[href*="amazon."]').count(), 0)
    assert.equal(await page.getByText(/Amazon Associate/).count(), 0)
    await page.getByText('Shot mostly on a Sony a7R III and a9').waitFor()
    // licensing stays hidden until keys are configured
    assert.equal(await page.getByRole('link', { name: 'Licensing' }).count(), 0)
    // hero rotates: a second slide fades in
    const visible = () => page.locator('[data-testid=hero] img.opacity-100').getAttribute('src')
    const first = await visible()
    await page.waitForFunction((f) => document.querySelector('[data-testid=hero] img.opacity-100')?.getAttribute('src') !== f, first, { timeout: 10000 })
    assert.equal(await page.getByText(/store|preset|rates|availability/i).count(), 0)
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/home.png`, fullPage: true })
  })

  await run('robots + noai', { width: 800, height: 600 }, async (page) => {
    const r = await page.request.get(BASE + '/robots.txt')
    assert.equal(r.status(), 200)
    assert.match(await r.text(), /User-agent: GPTBot\s+Disallow: \//)
    await page.goto(BASE + '/')
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noai, noimageai')
  })

  await run('share tags + sitemap', { width: 800, height: 600 }, async (page) => {
    for (const [path, title, img] of [['/', 'Zach Allia, Photographs', 'home'], ['/japan/', 'Japan, Zach Allia', 'japan'], ['/tour/', 'On Tour with Mike Posner, Zach Allia', 'tour']]) {
      const res = await page.request.get(BASE + path, { maxRedirects: 0 })
      assert.equal(res.status(), 200, `${path} status`)
      const html = await res.text()
      assert.ok(html.includes(`<title>${title}</title>`), `${path} title`)
      assert.ok(html.includes(`property="og:image" content="https://zachallia.com/og/${img}.jpg"`), `${path} og:image`)
      assert.ok(html.includes(`rel="canonical" href="https://zachallia.com${path}"`), `${path} canonical`)
      const og = await page.request.get(`${BASE}/og/${img}.jpg`)
      assert.equal(og.headers()['content-type'], 'image/jpeg', `${img}.jpg type`)
    }
    const sm = await (await page.request.get(BASE + '/sitemap.xml')).text()
    assert.equal((sm.match(/<url>/g) || []).length, 8)
    // in-site set links use the prerendered path
    await page.goto(BASE + '/', { waitUntil: 'load' })
    assert.equal(await page.locator('#work a').first().getAttribute('href'), '/animals/')
    assert.ok(sm.includes('<loc>https://zachallia.com/japan/</loc>'))
    assert.match(await (await page.request.get(BASE + '/robots.txt')).text(), /Sitemap: https:\/\/zachallia\.com\/sitemap\.xml/)
  })

  await run('gallery + lightbox', { width: 1440, height: 900 }, async (page) => {
    await page.goto(BASE + '/japan', { waitUntil: 'networkidle' })
    assert.equal(await page.locator('h1').textContent(), 'Japan')
    const tiles = page.locator('[data-testid=grid] button')
    assert.equal(await tiles.count(), 9)
    // justified rows: every full row fills the grid width
    const gridW = (await page.locator('[data-testid=grid]').boundingBox()).width
    const rowW = await page.locator('[data-testid=grid] > div').first().evaluate((r) => r.scrollWidth)
    assert.ok(Math.abs(rowW - gridW) <= 2, `row ${rowW} vs grid ${gridW}`)
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/gallery.png`, fullPage: true })
    await tiles.nth(2).click()
    await page.getByRole('dialog').waitFor()
    await counter(page, '3 / 9')
    assert.match(page.url(), /\?p=3$/)
    await page.keyboard.press('ArrowRight')
    await counter(page, '4 / 9')
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft')
    await counter(page, '9 / 9')
    await page.waitForLoadState('networkidle')
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/lightbox.png` })
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 3000 })
    assert.doesNotMatch(page.url(), /\?p=/)
    await page.getByRole('link', { name: /Next\s*Scotland/ }).click()
    await page.waitForURL(/\/scotland\/$/)
  })

  await run('deep link + 404', { width: 1280, height: 800 }, async (page) => {
    await page.goto(BASE + '/tour?p=5', { waitUntil: 'networkidle' })
    await counter(page, '5 / 7')
    await page.goto(BASE + '/nope', { waitUntil: 'networkidle' })
    await page.getByText('Nothing here.').waitFor()
  })

  await run('rapid keys on a slow CPU', { width: 1280, height: 800 }, async (page) => {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 8 })
    await page.goto(BASE + '/animals?p=1', { waitUntil: 'networkidle' })
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight', { delay: 5 })
    await counter(page, '8 / 12')
    for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowLeft', { delay: 5 })
    await counter(page, '11 / 12')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 5000 })
    await page.waitForTimeout(500)
    assert.equal(await page.getByRole('dialog').count(), 0, 'lightbox reopened after Escape')
  })

  await run('mobile', { width: 390, height: 844 }, async (page) => {
    for (const path of ['/', '/animals']) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' })
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert.ok(over <= 0, `${path} scrolls horizontally by ${over}px`)
    }
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/mobile-gallery.png` })
    await page.locator('[data-testid=grid] button').first().click()
    const box = await page.getByRole('dialog').boundingBox()
    await page.mouse.move(box.width - 30, box.height / 2)
    await page.touchscreen?.tap?.(box.width - 30, box.height / 2).catch(() => {})
  })

  await browser.close()
  if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
  console.log('all passed')
})().catch((e) => { console.error(e); process.exit(1) })
