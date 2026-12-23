import { useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  createHashRouter,
  RouterProvider,
  Outlet,
  Link,
  ScrollRestoration,
  useLocation,
} from 'react-router-dom'
import { Header, Footer } from './chrome'
import { Cursor, Pill } from './ui'
import { projects, offline } from './data'
import { Home, About } from './Home'
import { Work, Study } from './Work'
import { Services } from './Services'
import { Contact } from './Contact'
import { Privacy } from './Privacy'
import './base.css'
import './home.css'
import './pages.css'
import './details.css'
import './mockups.css'
import './form.css'
const SITE_URL = 'https://aman-mishra-ui-ux.vercel.app'
const meta: Record<string, string[]> = {
  '/': [
    'Aman Mishra — UI/UX Designer & Frontend Developer',
    'Aman Mishra is a UI/UX Designer & Frontend Developer in Navi Mumbai, India. Explore Figma case studies, interactive prototypes, Framer & web builds.',
  ],
  '/works': ['Work', 'Explore Figma case studies, interactive prototypes, e-commerce concepts, and responsive frontend builds designed and developed by Aman Mishra.'],
  '/about': [
    'About Aman Mishra',
    'Learn about Aman Mishra, MCA student at SIES College of Management Studies, UI/UX designer and frontend developer based in Navi Mumbai, India.',
  ],
  '/contact': [
    'Start a project',
    'Share your project scope, timing, and brief to start a UI/UX design, Framer, Wix Studio, or frontend development project with Aman Mishra.',
  ],
  '/services': [
    'Services',
    'UI/UX design, responsive web design, interactive prototyping, e-commerce flows, Framer, Wix Studio, frontend development, and design QA by Aman Mishra.',
  ],
  '/privacy': [
    'Privacy policy & Terms',
    'How Aman Mishra collects, uses, and protects personal information when you visit this website or get in touch.',
  ],
}
for (const p of projects)
  meta['/works/' + p.slug] = [p.name + ' case study', p.title + '. ' + p.summary]
function Layout() {
  const { pathname, key, hash } = useLocation(),
    last = useRef('')
  useLayoutEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/'
    const [title, desc] = meta[path] ?? [
      'Page not found',
      'Find Aman Mishra’s design portfolio and case studies.',
    ]
    const fullTitle = title + (path === '/' ? '' : ' — Aman Mishra')
    const canonicalUrl = SITE_URL + (path === '/' ? '/' : path)
    document.title = fullTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', desc)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', fullTitle)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', desc)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', fullTitle)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', desc)
    const anchor = hash && document.getElementById(hash.slice(1))
    if (anchor) {
      anchor.tabIndex = -1
      anchor.focus({ preventScroll: true })
    } else if (last.current && last.current !== pathname)
      document.getElementById('main')?.focus({ preventScroll: true })
    last.current = pathname
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const intro = document.querySelector<HTMLElement>('.introBlock')
    const bio = document.querySelector<HTMLElement>('.bio')
    const closing = document.querySelector<HTMLElement>('.close')
    let frame = 0
    let introVisible = Boolean(intro)
    let bioVisible = Boolean(bio)
    let closingVisible = Boolean(closing)
    let lastRead = -1
    let lastBioZoom = -1
    let lastReveal = -1
    function draw() {
      frame = 0
      if (intro && introVisible) {
        const y = intro.getBoundingClientRect().top
        const p = Math.round(Math.max(0, Math.min(1, (.76 * innerHeight - y) / (.73 * innerHeight))) * 250) / 250
        const next = reduce.matches ? 1 : p
        if (next !== lastRead) {
          lastRead = next
          intro.style.setProperty('--read', String(next))
        }
      }
      if (bio && bioVisible) {
        const rect = bio.getBoundingClientRect()
        const p = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)))
        const zoom = Math.round((1 + Math.sin(p * Math.PI) * 0.12) * 1000) / 1000
        const next = reduce.matches ? 1 : zoom
        if (next !== lastBioZoom) {
          lastBioZoom = next
          bio.style.setProperty('--bio-zoom', String(next))
        }
      }
      if (closing && closingVisible) {
        const y = closing.getBoundingClientRect().top
        const p = Math.round(Math.max(0, Math.min(1, (innerHeight - y) / innerHeight)) * 250) / 250
        const next = reduce.matches ? 1 : p
        if (next !== lastReveal) {
          lastReveal = next
          closing.style.setProperty('--reveal', String(next))
        }
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw) }
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === intro) introVisible = entry.isIntersecting
          if (entry.target === bio) bioVisible = entry.isIntersecting
          if (entry.target === closing) closingVisible = entry.isIntersecting
        })
        schedule()
      },
      { rootMargin: '120px 0px' },
    )
    if (intro) sectionObserver.observe(intro)
    if (bio) sectionObserver.observe(bio)
    if (closing) sectionObserver.observe(closing)
    draw()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    reduce.addEventListener('change', schedule)

    // Luxury Lenis-tuned inertial wheel smoothing (consistent 60Hz–240Hz; zero forced layout reads in wheel handler).
    let wheelRaf = 0
    let lastTime = 0
    let targetY = window.scrollY
    let currentY = window.scrollY
    let smoothing = false
    let maxY = Math.max(0, document.documentElement.scrollHeight - innerHeight)
    const syncMaxY = () => {
      maxY = Math.max(0, document.documentElement.scrollHeight - innerHeight)
      if (targetY > maxY) targetY = maxY
    }
    const roScroll = new ResizeObserver(syncMaxY)
    roScroll.observe(document.documentElement)
    const stopSmooth = () => {
      if (wheelRaf) cancelAnimationFrame(wheelRaf)
      wheelRaf = 0
      lastTime = 0
      smoothing = false
    }
    const stepWheel = (now: number) => {
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60
      lastTime = now
      const diff = targetY - currentY
      if (Math.abs(diff) < 0.08) {
        currentY = targetY
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior })
        stopSmooth()
        return
      }
      // Silky exponential ease-out matching Lenis-style buttery momentum across any refresh rate.
      const factor = 1 - Math.exp(-6.2 * dt)
      currentY += diff * factor
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior })
      wheelRaf = requestAnimationFrame(stepWheel)
    }
    const onWheel = (e: WheelEvent) => {
      if (document.documentElement.classList.contains('is-loading')) {
        e.preventDefault()
        stopSmooth()
        return
      }
      if (reduce.matches || e.ctrlKey || e.metaKey || e.shiftKey) return
      // Keep tiny precision trackpad micro-nudges and inner scrollable panes native.
      const absY = Math.abs(e.deltaY)
      if (absY < 10 && e.deltaMode === 0) {
        stopSmooth()
        return
      }
      const el = e.target as HTMLElement | null
      if (el?.closest('dialog, textarea, select, [role="listbox"], .read.zoom, .viewer')) {
        stopSmooth()
        return
      }
      if (maxY <= 0) return
      e.preventDefault()
      // Re-sync smoothly if browser jumped (anchor link, scrollbar drag, find-in-page).
      if (!smoothing || Math.abs(window.scrollY - currentY) > 120) {
        currentY = window.scrollY
        targetY = window.scrollY
        lastTime = 0
        smoothing = true
      }
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1
      const delta = Math.max(-420, Math.min(420, e.deltaY * scale))
      targetY = Math.max(0, Math.min(maxY, targetY + delta))
      if (!wheelRaf) wheelRaf = requestAnimationFrame(stepWheel)
    }
    const onManual = () => stopSmooth()
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('pointerdown', onManual, { passive: true })
    window.addEventListener('keydown', onManual, { passive: true })
    window.addEventListener('resize', syncMaxY, { passive: true })

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        }),
      { rootMargin: '0px 0px 0px 0px' },
    )
    document
      .querySelectorAll('[data-rise],.signature,.flowers,.statement')
      .forEach((el) => observer.observe(el))
    return () => {
      observer.disconnect()
      sectionObserver.disconnect()
      roScroll.disconnect()
      stopSmooth()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointerdown', onManual)
      window.removeEventListener('keydown', onManual)
      window.removeEventListener('resize', syncMaxY)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduce.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [pathname, key, hash])
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
          window.scrollTo(0, 0)
        }}
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} key={pathname}>
        <Outlet />
      </main>
      <Footer />
      <Cursor />
      <ScrollRestoration
        getKey={(location) =>
          location.key === 'default'
            ? location.pathname + location.search + location.hash
            : location.key
        }
      />
    </>
  )
}
export function Missing() {
  return (
    <div className="wrap inner missing">
      <span className="mono">404 / Aman Mishra</span>
      <h1>This page took a wrong turn.</h1>
      <div className="actions">
        <Pill to="/">Home</Pill>
        <Link to="/works" className="uline">
          Explore work
        </Link>
      </div>
    </div>
  )
}
const router = (offline ? createHashRouter : createBrowserRouter)(
  [
    {
      path: '/',
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        { path: 'works', element: <Work /> },
        { path: 'works/:slug', element: <Study /> },
        { path: 'services', element: <Services /> },
        { path: 'about', element: <About /> },
        { path: 'contact', element: <Contact /> },
        { path: 'privacy', element: <Privacy /> },
        { path: '*', element: <Missing /> },
      ],
    },
  ],
  { basename: offline ? '/' : import.meta.env.BASE_URL },
)
createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)
