import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const baseURL = (process.env.SITE_URL || 'https://mumortsev.github.io/Poetessa').replace(/\/$/, '')
const basePath = process.env.SITE_BASE_PATH || '/Poetessa/'
const author = 'Анжела Федоренко'
const collection = 'География чувств'
const image = baseURL + '/images/social.jpg'
const root = 'dist'
const input = 'src/data/poems.json'
const poems = JSON.parse(await readFile(input, 'utf8'))
const template = await readFile(join(root, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(join(root, '.vite/manifest.json'), 'utf8'))
const server = await createServer({ server: { middlewareMode: true, watch: null, ws: false }, mode: 'production' })

const escape = (text) => String(text).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])
const json = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')
const urlOf = (path) => baseURL + path
const titleCounts = new Map()
for (const { title } of poems) titleCounts.set(title, (titleCounts.get(title) || 0) + 1)
function viewPreloads(source) {
  const files = new Set()
  const collect = (key) => {
    const entry = manifest[key]
    if (!entry || entry.isEntry || files.has(entry.file)) return
    files.add(entry.file)
    for (const imported of entry.imports || []) collect(imported)
  }
  collect(source)
  return [...files].map((file) => `<link rel="modulepreload" href="${basePath}${file}">`)
}
const displayPreload = `<link rel="preload" href="${basePath}fonts/oranienbaum-cyrillic.woff2" as="font" type="font/woff2" crossorigin>`
const poemURL = (poem) => `/poem/${poem.id}/`

const pages = [
  { path: '/', title: `Анжела Федоренко — стихи | География чувств`, description: `Авторский сайт поэтессы Анжелы Федоренко «География чувств». Собрание из ${poems.length} стихотворений о любви, отношениях и внутренней жизни.` },
  { path: '/library/', title: `Библиотека — ${collection}`, description: `Полное собрание стихотворений Анжелы Федоренко. ${poems.length} публикаций, любовная и философская лирика.` },
  { path: '/about/', title: `Между строк — ${author}`, description: 'Анжела Федоренко — поэтесса. «География чувств» — собрание её стихотворений о любви, близости и внутренней жизни.' },
  ...poems.map((poem) => ({
    path: poemURL(poem),
    title: `${poem.title}${titleCounts.get(poem.title) > 1 ? ` · ${poem.date}` : ''} — ${author}`,
    description: `«${poem.title}» — стихотворение Анжелы Федоренко от ${poem.date}. ${poem.text.replace(/\s+/g, ' ').trim().slice(0, 122)}`,
    poem,
  })),
]

try {
  const {
    StaticHome, StaticAbout, StaticPage, heroLandscapeSizes, heroPortraitSizes,
    imageSet, landscapeMedia, portraitMedia,
  } = await server.ssrLoadModule('/src/static.jsx')

  for (const page of pages) {
    const { path, title, description, poem } = page
    const isHome = path === '/'
    const isAbout = path === '/about/'
    const url = urlOf(isAbout ? '/' : path)
    const date = poem && poem.date.split('.').reverse().join('-')
    const tags = {
      '@context': 'https://schema.org',
      '@type': poem ? 'CreativeWork' : path === '/library/' ? 'CollectionPage' : 'WebPage',
      name: poem?.title || title,
      url,
      inLanguage: 'ru',
      description,
      image,
      author: { '@type': 'Person', name: author, sameAs: 'https://stihi.ru/avtor/anzhela25' },
      ...(poem && { datePublished: date, genre: poem.category, text: poem.text, isBasedOn: poem.source }),
    }
    const metadata = [
      `<title>${escape(title)}</title>`,
      `<meta name="description" content="${escape(description)}">`,
      `<link rel="canonical" href="${url}" data-site-base="${escape(baseURL)}">`,
      ...Object.entries({
        title, description, url, image, locale: 'ru_RU', site_name: collection,
        'image:width': 1200, 'image:height': 675, 'image:alt': author,
        type: poem ? 'article' : 'website',
      }).map(([name, value]) => `<meta property="og:${name}" content="${escape(value)}">`),
      ...(isAbout ? [
        displayPreload,
      ] : []),
      ...(poem ? [`<meta property="article:published_time" content="${date}">`] : []),
      '<meta name="twitter:card" content="summary_large_image">',
      `<script type="application/ld+json">${json(tags)}</script>`,
      ...(isHome ? [
        `<link rel="preload" as="image" type="image/avif" media="${portraitMedia}" imagesrcset="${imageSet('portrait', 'avif')}" imagesizes="${heroPortraitSizes}" fetchpriority="high">`,
        `<link rel="preload" as="image" type="image/avif" media="${landscapeMedia}" imagesrcset="${imageSet('landscape', 'avif')}" imagesizes="${heroLandscapeSizes}" fetchpriority="high">`,
        displayPreload,
      ] : []),
      ...(poem ? [
        displayPreload,
        `<link rel="preload" href="${basePath}fonts/literata-cyrillic.woff2" as="font" type="font/woff2" crossorigin>`,
        ...viewPreloads('src/Reader.jsx'),
      ] : []),
    ].join('\n    ')
    const markup = isHome || isAbout
      ? `<div id="root" data-page="${isHome ? 'home' : 'about'}">${renderToString(createElement(isHome ? StaticHome : StaticAbout))}</div>`
      : `<div id="static-page">${renderToStaticMarkup(createElement(StaticPage, { path, poem, poems }))}</div><div id="root" hidden></div>${poem ? `<script id="published-poem" type="application/json">${json({ ...poem, sharedTitle: titleCounts.get(poem.title) > 1 })}</script>` : ''}`
    const folder = join(root, path.slice(1))
    await mkdir(folder, { recursive: true })
    await writeFile(join(folder, 'index.html'), template
      .replace('<!-- metadata -->', () => metadata)
      .replace('<div id="root"></div>', () => markup)
      .replace(/<title data-fallback>[^<]*<\/title>\n?/, ''))
  }

  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + pages.filter(({ path }) => path !== '/about/').map(({ path }) => `  <url><loc>${urlOf(path)}</loc></url>`).join('\n')
    + '\n</urlset>\n'
  await writeFile(join(root, 'sitemap.xml'), sitemap)
  await writeFile(join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${baseURL}/sitemap.xml\n`)
  await writeFile(join(root, '404.html'), template.replace('<!-- metadata -->', '<meta name="robots" content="noindex">'))
  await mkdir(join(root, 'data'), { recursive: true })
  await copyFile(input, join(root, 'data/poems.json'))
  console.log(`Prerendered ${pages.length} pages, including ${poems.length} poems.`)
} finally {
  await server.close()
}
