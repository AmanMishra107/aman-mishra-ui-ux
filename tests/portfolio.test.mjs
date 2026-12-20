import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { initial, validate, briefText, copyBrief } from '../src/enquiry.ts'
const data = JSON.parse(readFileSync('portfolio-data.json', 'utf-8'))
test('Unique project routes, original Figma node identifiers and local files', () => {
  assert.equal(new Set(data.map((p) => p.slug)).size, data.length)
  for (const p of data) {
    for (const key of [
      'designUrl',
      'desktopDesignUrl',
      'mobileDesignUrl',
      'prototypeUrl',
      'mobilePrototypeUrl',
    ]) {
      if (!p[key]) continue
      const u = new URL(p[key])
      assert.equal(u.hostname, 'www.figma.com')
      assert.ok(
        u.pathname.startsWith(key.toLowerCase().includes('prototype') ? '/proto/' : '/design/'),
      )
      assert.match(u.searchParams.get('node-id'), /^\d+-\d+$/)
    }
    for (const f of [p.cover, p.foreground, p.demoUrl, ...p.gallery.map((g) => g.src)].filter(
      Boolean,
    ))
      assert.ok(existsSync('public' + f), f)
  }
})
test('Résumé has a PDF header', () =>
  assert.equal(
    readFileSync('public/portfolio/profile/aman-mishra-cv.pdf').subarray(0, 5).toString(),
    '%PDF-',
  ))
test('Enquiry validation covers required fields', () => {
  assert.ok(validate(initial, 0).services)
  assert.ok(validate(initial, 1).budget)
  assert.ok(validate(initial, 1).project)
  assert.ok(validate(initial, 1).launch)
  assert.ok(validate({ ...initial, email: 'invalid@' }, 2).email)
  assert.ok(validate(initial, 2).name)
})
test('Brief includes the selected services and edited details', () => {
  const d = {
    ...initial,
    services: ['Frontend', 'Web design'],
    project: 'Online store',
    budget: 'Under ₹25,000',
    launch: 'In 1 to 3 months',
    brief: 'A test storefront',
    name: 'Example',
    email: 'test@example.org',
  }
  for (let i = 0; i < 3; i++) assert.deepEqual(validate(d, i), {})
  assert.ok(briefText(d).includes('Frontend, Web design'))
  for (const key of ['project','budget','launch']) assert.ok(briefText(d).includes(d[key]))
  assert.deepEqual(validate({...d,brief:''}, 2), {})
  assert.ok(!briefText(d).includes('Location'))
  assert.ok(briefText({ ...d, brief: 'Second draft' }).includes('Second draft'))
})

test('The frontend projects point to the matching live sites and repositories', () => {
  const targets = [
    [
      'kirti-kunj',
      'https://jewellery-landing-page-six.vercel.app/',
      'https://github.com/AmanMishra107/jewellery-landing-page',
    ],
    [
      'kenzo-fitness',
      'https://kenzo-fitness.vercel.app/',
      'https://github.com/AmanMishra107/kenzo-fitness',
    ],
  ]
  for (const [slug, live, repo] of targets) {
    const p = data.find((entry) => entry.slug === slug)
    assert.equal(p.liveUrl, live)
    assert.equal(p.repoUrl, repo)
    assert.equal(p.type, 'Frontend')
    assert.equal(p.featuredOrder, null)
  }
})
test('The brief stays available for manual copying if clipboard permission is denied', async () => {
  let copied = ''
  const text = briefText(initial)
  assert.equal(
    await copyBrief(text, async (value) => {
      copied = value
    }),
    true,
  )
  assert.equal(copied, text)
  assert.equal(
    await copyBrief(text, async () => {
      throw new Error('Clipboard blocked')
    }),
    false,
  )
  assert.equal(
    await copyBrief(text, () => {
      throw new TypeError('Clipboard unavailable')
    }),
    false,
  )
})

test('ORVANE starts the selection with all ten matching web and Behance panels', () => {
  const watch = data.find(p => p.slug === 'orvane')
  assert.equal(watch.featuredOrder, 1)
  assert.equal(watch.gallery.length, 10)
  watch.gallery.forEach((f, index) => {
    const stem=f.src.split('/').pop().replace(/\.webp$/, '')
    assert.ok(stem.startsWith(String(index+1).padStart(2,'0')+'-'))
    assert.ok(existsSync('Behance/Project/'+stem+'.png'))
    assert.ok(f.alt.length > 0)
  })
  const guide = readFileSync('Behance/Readme.txt','utf8')
  for(const link of [watch.designUrl, watch.desktopDesignUrl, watch.prototypeUrl, watch.mobilePrototypeUrl])
    assert.ok(guide.includes(link), link)
  assert.ok(existsSync('Behance/Cover/ORVANE-Cover.jpg'))
})

test('Each service has its own project and every project has a screen pair', () => {
  const serviceData = readFileSync('src/data.ts','utf8')
  const slugs = [...serviceData.matchAll(/project: '([^']+)'/g)].map(m=>m[1])
  const mockups = readFileSync('src/Mockup.tsx','utf8')
  assert.deepEqual(slugs.sort(), data.map(p=>p.slug).sort())
  for(const slug of slugs) assert.ok(mockups.includes("'"+slug+"':"),slug)
  for (const [,src] of mockups.matchAll(/file="([^"]+)"/g)) assert.ok(existsSync('public/portfolio/'+src),src)
})

test('All eight intro images are distinct local files', () => {
  const code = readFileSync('src/PhotoTrail.tsx','utf8')
  const files = [...code.matchAll(/\['([^']+\.(?:webp|jpg))',/g)].map(m=>m[1])
  assert.equal(new Set(files).size,8)
  for(const src of files) assert.ok(existsSync('public/portfolio/'+src),src)
})

test('The updated hero and original transparent portrait are both bundled', () => {
  for(const file of ['aman-hero.webp','hero.webp']) {
    const bytes = readFileSync('public/portfolio/profile/'+file)
    assert.equal(bytes.subarray(8,12).toString(),'WEBP')
    assert.ok(bytes.includes(Buffer.from('ALPH')))
  }
})
