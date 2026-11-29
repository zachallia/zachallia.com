// Licensing form test. Needs a build made with Cloudflare's public Turnstile test keys:
//   VITE_FORMSPREE_ID=test VITE_TURNSTILE_SITE_KEY=<key> npm run build
// Formspree is stubbed so no real email is sent.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const BASE = process.env.BASE || 'http://localhost:4173'
const MODE = process.env.MODE || 'pass' // 'pass' (1x0...AA) or 'block' (2x0...AB)

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  let posted = null
  await page.route('https://formspree.io/f/**', async (route) => {
    posted = JSON.parse(route.request().postData())
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
  })

  // entry point: lightbox link carries the photo through
  await page.goto(BASE + '/japan?p=3', { waitUntil: 'networkidle' })
  await page.getByRole('link', { name: 'License this photo' }).click()
  await page.waitForURL(/\/license\?photo=japan-05$/)
  await page.getByRole('link', { name: 'Japan, #3' }).waitFor()
  assert.equal(await page.getByRole('dialog').count(), 0)

  const send = page.getByRole('button', { name: 'Send' })
  assert.equal(await send.isDisabled(), true, 'send must be disabled before Turnstile passes')

  await page.getByLabel('Name').fill('Test Person')
  await page.getByLabel('Email').fill('test@example.com')
  await page.getByLabel('Use').selectOption('Editorial')
  await page.getByLabel('Details').fill('Magazine feature, half page, spring issue.')

  if (MODE === 'block') {
    await page.waitForTimeout(6000)
    assert.equal(await send.isDisabled(), true, 'send stayed enabled with a failing challenge')
    assert.equal(posted, null)
    console.log('ok blocked challenge keeps send disabled')
  } else {
    await page.waitForFunction(() => !document.querySelector('button[type=submit]').disabled, null, { timeout: 15000 })
    await send.click()
    await page.getByText('Thanks, got it.').waitFor()
    assert.equal(posted.email, 'test@example.com')
    assert.equal(posted._replyto, 'test@example.com')
    assert.equal(posted.use, 'Editorial')
    assert.match(posted.photo, /japan-05/)
    assert.match(posted._subject, /^Licensing: Japan #3$/)
    assert.ok(posted['cf-turnstile-response']?.length > 10, 'turnstile token missing')
    console.log('ok submit carries photo + turnstile token')

    // honeypot: filled hidden field never reaches Formspree
    posted = null
    await page.goto(BASE + '/license', { waitUntil: 'networkidle' })
    await page.getByLabel('Name').fill('Bot')
    await page.getByLabel('Email').fill('bot@example.com')
    await page.getByLabel('Use').selectOption('Editorial')
    await page.getByLabel('Details').fill('buy cheap watches now please')
    await page.locator('input[name=_gotcha]').fill('http://spam.example', { force: true })
    await page.waitForFunction(() => !document.querySelector('button[type=submit]').disabled, null, { timeout: 15000 })
    await page.getByRole('button', { name: 'Send' }).click()
    await page.getByText('Thanks, got it.').waitFor()
    assert.equal(posted, null, 'honeypot submission was sent')
    console.log('ok honeypot drops bot submission')
  }
  await browser.close()
  if (errors.length) { console.error(errors); process.exit(1) }
  console.log('license passed')
})().catch((e) => { console.error(e); process.exit(1) })
