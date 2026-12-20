import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
const projects = JSON.parse(readFileSync('portfolio-data.json', 'utf8'))
const html = readFileSync('dist/index.html', 'utf8')
const routes = [
  ['works', 'Work'],
  ['about', 'About me'],
  ['contact', 'Start a project'],
  ['services', 'Services'],
  ['privacy', 'Privacy policy'],
  ...projects.map((p) => ['works/' + p.slug, p.name + ' case study']),
]
for (const [path, title] of routes) {
  if (!/^[a-z0-9/-]+$/.test(path)) throw new Error('Use lower-case slugs with hyphens')
  mkdirSync('dist/' + path, { recursive: true })
  writeFileSync(
    'dist/' + path + '/index.html',
    html.replace(
      /<title>.*?<\/title>/,
      '<title>' + title.replaceAll('&', '&amp;').replaceAll('<', '&lt;') + ' — Aman Mishra</title>',
    ),
  )
}
copyFileSync('dist/index.html', 'dist/404.html')
mkdirSync('dist/fonts', { recursive: true })
for (const name of ['inter', 'spline-sans-mono', 'big-shoulders', 'mona-sans', 'martian-mono']) {
  copyFileSync(
    'node_modules/@fontsource-variable/' + name + '/LICENSE',
    'dist/fonts/' + name + '-license.txt',
  )
}
// The local launcher uses hash links and sibling files, so no installation is needed.
// The normal hosted build still uses standard paths and a cacheable module.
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
