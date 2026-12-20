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
const meta: Record<string, string[]> = {
  '/': [
    'Aman Mishra — UI/UX Designer & Frontend Developer',
    'Explore my design projects, Figma prototypes and frontend interactions. Based in India.',
  ],
  '/works': ['Work', 'Explore my Figma case studies and frontend websites in grid or index view.'],
  '/about': [
    'About me',
    'My design principles, web design and development background, education and résumé.',
  ],
  '/contact': [
    'Start a project',
    'Put together a project brief and contact Aman Mishra on Behance.',
  ],
  '/services': [
    'Services',
    'Explore UI/UX design, web design, prototyping, e-commerce and frontend development.',
  ],
  '/privacy': [
    'Privacy policy',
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
    document.title = title + (path === '/' ? '' : ' — Aman Mishra')
    document.querySelector('meta[name="description"]')?.setAttribute('content', desc)
    const anchor = hash && document.getElementById(hash.slice(1))
    if (anchor) {
      anchor.tabIndex = -1
      anchor.focus({ preventScroll: true })
    } else if (last.current && last.current !== pathname)
      document.getElementById('main')?.focus({ preventScroll: true })
    last.current = pathname
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const intro = document.querySelector<HTMLElement>('.introBlock')
    const closing = document.querySelector<HTMLElement>('.close')
    let frame = 0
    let introVisible = Boolean(intro)
    let closingVisible = Boolean(closing)
    let lastRead = -1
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
          if (entry.target === closing) closingVisible = entry.isIntersecting
        })
        schedule()
      },
      { rootMargin: '120px 0px' },
    )
    if (intro) sectionObserver.observe(intro)
    if (closing) sectionObserver.observe(closing)
    draw()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    reduce.addEventListener('change', schedule)

    // Buttery smooth wheel inertia for discrete mouse wheels (leaves trackpads & touch untouched).
    let wheelRaf = 0
    let targetY = window.scrollY
    let currentY = window.scrollY
    let smoothing = false
    const stopSmooth = () => {
      if (wheelRaf) cancelAnimationFrame(wheelRaf)
      wheelRaf = 0
      smoothing = false
    }
    const stepWheel = () => {
      const diff = targetY - currentY
      if (Math.abs(diff) < 0.6) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior })
        stopSmooth()
        return
      }
      currentY += diff * 0.14
      window.scrollTo({ top: currentY, behavior: 'instant' as ScrollBehavior })
      wheelRaf = requestAnimationFrame(stepWheel)
    }
    const onWheel = (e: WheelEvent) => {
      if (reduce.matches || e.ctrlKey || e.metaKey || e.shiftKey) return
      // Skip smooth trackpad micro-deltas and inner scrollable containers.
      const absY = Math.abs(e.deltaY)
      if (absY < 28 && e.deltaMode === 0) {
        stopSmooth()
        return
      }
      const el = e.target as HTMLElement | null
      if (el?.closest('dialog, textarea, select, [role="listbox"], .read.zoom, .viewer')) {
        stopSmooth()
        return
      }
      const maxY = Math.max(0, document.documentElement.scrollHeight - innerHeight)
      if (maxY <= 0) return
      e.preventDefault()
      if (!smoothing) {
        currentY = window.scrollY
        targetY = window.scrollY
        smoothing = true
      }
      const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1
      targetY = Math.max(0, Math.min(maxY, targetY + e.deltaY * scale))
      if (!wheelRaf) wheelRaf = requestAnimationFrame(stepWheel)
    }
    const onManual = () => stopSmooth()
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('pointerdown', onManual, { passive: true })
    window.addEventListener('keydown', onManual, { passive: true })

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
      stopSmooth()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointerdown', onManual)
      window.removeEventListener('keydown', onManual)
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
