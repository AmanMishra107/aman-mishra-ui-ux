import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'

const SITE = 'https://aman-mishra-ui-ux.vercel.app'
const DEFAULT_OG_IMAGE = SITE + '/portfolio/about/hero-studio.jpg'
const TODAY = new Date().toISOString().slice(0, 10)

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const projects = JSON.parse(readFileSync('portfolio-data.json', 'utf8'))
const html = readFileSync('dist/index.html', 'utf8')

const routes = [
  {
    path: 'works',
    title: 'Work — Selected UI/UX & Frontend Projects',
    desc: 'Explore Figma case studies, interactive prototypes, e-commerce concepts, and responsive frontend builds designed and developed by Aman Mishra.',
    image: DEFAULT_OG_IMAGE,
    priority: '0.9',
    changefreq: 'weekly',
  },
  {
    path: 'services',
    title: 'Services — UI/UX Design, Web Design & Frontend Development',
    desc: 'UI/UX design, responsive web design, interactive prototyping, e-commerce flows, Framer, Wix Studio, frontend development, and design QA by Aman Mishra.',
    image: DEFAULT_OG_IMAGE,
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: 'about',
    title: 'About Aman Mishra — UI/UX Designer & Frontend Developer',
    desc: 'Learn about Aman Mishra, MCA student at SIES College of Management Studies, UI/UX designer and frontend developer based in Navi Mumbai, India.',
    image: DEFAULT_OG_IMAGE,
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: 'contact',
    title: 'Start a Project — Contact Aman Mishra',
    desc: 'Share your project scope, timing, and brief to start a UI/UX design, Framer, Wix Studio, or frontend development project with Aman Mishra.',
    image: DEFAULT_OG_IMAGE,
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: 'privacy',
    title: 'Privacy Policy & Terms',
    desc: 'How Aman Mishra collects, uses, and protects personal information when you visit this website or submit a project enquiry.',
    image: DEFAULT_OG_IMAGE,
    priority: '0.3',
    changefreq: 'yearly',
  },
  ...projects.map((p) => {
    const rawImg = p.cover || (p.gallery && p.gallery[0] && p.gallery[0].src) || ''
    const imgUrl = rawImg ? SITE + '/' + rawImg.replace(/^\//, '') : DEFAULT_OG_IMAGE
    return {
      path: 'works/' + p.slug,
      title: p.name + ' Case Study — ' + p.title,
      desc: p.summary,
      image: imgUrl,
      priority: '0.8',
      changefreq: 'monthly',
    }
  }),
]

function injectMeta(template, { url, fullTitle, desc, image }) {
  return template
    .replace(/<title>.*?<\/title>/, `<title>${esc(fullTitle)}</title>`)
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${esc(url)}" />`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${esc(desc)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:title" content="${esc(fullTitle)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:description" content="${esc(desc)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:url" content="${esc(url)}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:image" content="${esc(image)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${esc(desc)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:image" content="${esc(image)}" />`,
    )
}

// Generate static route-specific HTML files for crawlers & link previews.
for (const r of routes) {
  if (!/^[a-z0-9/-]+$/.test(r.path)) throw new Error('Use lower-case slugs with hyphens')
  const url = `${SITE}/${r.path}`
  const fullTitle = `${r.title} — Aman Mishra`
  mkdirSync('dist/' + r.path, { recursive: true })
  writeFileSync(
    'dist/' + r.path + '/index.html',
    injectMeta(html, { url, fullTitle, desc: r.desc, image: r.image }),
  )
}

// Ensure 404.html is explicitly noindex so search engines never index missing routes.
const notFoundHtml = html
  .replace(/<title>.*?<\/title>/, '<title>Page not found — Aman Mishra</title>')
  .replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
    '<meta name="robots" content="noindex, nofollow" />',
  )
writeFileSync('dist/404.html', notFoundHtml)

// Generate sitemap.xml automatically on every build.
const sitemapEntries = [
  {
    loc: `${SITE}/`,
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '1.0',
    image: DEFAULT_OG_IMAGE,
  },
  ...routes.map((r) => ({
    loc: `${SITE}/${r.path}`,
    lastmod: TODAY,
    changefreq: r.changefreq,
    priority: r.priority,
    image: r.image,
  })),
]

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemapEntries
  .map(
    (e) => `  <url>
    <loc>${esc(e.loc)}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
    <image:image>
      <image:loc>${esc(e.image)}</image:loc>
    </image:image>
  </url>`,
  )
  .join('\n')}
</urlset>
`
writeFileSync('dist/sitemap.xml', sitemapXml)

mkdirSync('dist/fonts', { recursive: true })
for (const name of ['inter', 'spline-sans-mono', 'big-shoulders', 'mona-sans', 'martian-mono']) {
  copyFileSync(
    'node_modules/@fontsource-variable/' + name + '/LICENSE',
    'dist/fonts/' + name + '-license.txt',
  )
}

// Local offline launcher using hash links and sibling files.
const app = html.match(/src="[^"]*\/assets\/([^"]+\.js)"/)[1]
const css = html.match(/href="[^"]*\/assets\/([^"]+\.css)"/)[1]
const js = readFileSync('dist/assets/' + app, 'utf8').replaceAll('</script', '<\\/script')
const styles = readFileSync('dist/assets/' + css, 'utf8')
  .replace(
    /url\(\/[^)]*?([^/()]+\.woff2)\)/g,
    (_, f) =>
      'url(data:font/woff2;base64,' + readFileSync('dist/assets/' + f).toString('base64') + ')',
  )
  .replace(/url\(\/[^)]*?(portfolio\/[^)]+|flower.svg)\)/g, 'url(./dist/$1)')
const launcher = html
  .replace('<html ', '<html data-local-preview ')
  .replace(/<link\s[^>]+>/g, '')
  .replace(/<script .*?<\/script>/, '')
  .replace(
    '</head>',
    () => '<link rel="icon" href="./dist/am.svg"><style>' + styles + '</style></head>',
  )
  .replace('</body>', () => '<script type="module">' + js + '</script></body>')
writeFileSync('Open-Portfolio.html', launcher)
