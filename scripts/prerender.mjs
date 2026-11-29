// Post-build: give every set its own HTML entry with set-specific share
// tags (title, description, canonical, og/twitter image) plus crawlable
// fallback markup, and write sitemap.xml. React replaces #root on load.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SITE = 'https://zachallia.com'
const { galleries } = JSON.parse(readFileSync(join(ROOT, 'src/data/galleries.json'), 'utf8'))
const template = readFileSync(join(DIST, 'index.html'), 'utf8')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function setMeta(html, { title, description, url, image }) {
  const rep = (re, val) => {
    if (!re.test(html)) throw new Error(`template is missing ${re}`)
    html = html.replace(re, val)
  }
  rep(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  rep(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
  rep(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
  rep(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
  rep(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
  rep(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
  rep(/(<meta property="og:image" content=")[^"]*/, `$1${image}`)
  rep(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
  rep(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(description)}`)
  rep(/(<meta name="twitter:image" content=")[^"]*/, `$1${image}`)
  return html
}

function withFallback(html, body) {
  return html.replace('<div id="root"></div>', `<div id="root"></div><noscript>${body}</noscript>`)
}

const nav = galleries.map((g) => `<li><a href="/${g.slug}">${esc(g.title)}</a></li>`).join('')

// home
writeFileSync(
  join(DIST, 'index.html'),
  withFallback(template, `<h1>Zach Allia, Photographs</h1><p>An archive of some of my photos.</p><ul>${nav}</ul>`),
)

for (const g of galleries) {
  const name = g.note ? `${g.title} ${g.note}` : g.title
  const meta = {
    title: `${name}, Zach Allia`,
    description: `${name}: ${g.photos.length} photographs by Zach Allia, from an archive of people, places, and puppies.`,
    url: `${SITE}/${g.slug}`,
    image: `${SITE}/og/${g.slug}.jpg`,
  }
  const imgs = g.photos
    .map((p, i) => `<img src="/photos/${p.id}-1600.webp" width="${p.w}" height="${p.h}" alt="${esc(g.title)}, photograph ${i + 1}" loading="lazy">`)
    .join('')
  const html = withFallback(setMeta(template, meta), `<h1>${esc(name)}</h1>${imgs}<ul>${nav}</ul>`)
  // hosts differ on how /slug resolves, so write both forms
  writeFileSync(join(DIST, `${g.slug}.html`), html)
  mkdirSync(join(DIST, g.slug), { recursive: true })
  writeFileSync(join(DIST, g.slug, 'index.html'), html)
}

// sitemap with image entries for Google Images
const today = new Date().toISOString().slice(0, 10)
const urls = [
  `<url><loc>${SITE}/</loc><lastmod>${today}</lastmod></url>`,
  ...galleries.map(
    (g) =>
      `<url><loc>${SITE}/${g.slug}</loc><lastmod>${today}</lastmod>${g.photos
        .map((p) => `<image:image><image:loc>${SITE}/photos/${p.id}-2400.webp</image:loc></image:image>`)
        .join('')}</url>`,
  ),
]
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`,
)
console.log(`prerendered ${galleries.length} sets + sitemap`)
