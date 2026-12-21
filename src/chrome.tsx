import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { profile, projects, services, two } from './data'
import { Avatar, Disc, Pill, Out, Fit, useDialog, LiveClock } from './ui'
import { ServiceArt } from './Services'
export function Brand({ poster = false }: { poster?: boolean }) {
  return (
    <Link className="brand" aria-label="Aman, home" to="/">
      {poster && <Avatar />}Aman
    </Link>
  )
}
export function MenuButton() {
  const [open, setOpen] = useState(false)
  const { key } = useLocation()
  useEffect(() => setOpen(false), [key])
  return (
    <>
      <button
        className="menubtn"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        Menu <i />
      </button>
      {open && <Sheet close={() => setOpen(false)} />}
    </>
  )
}
function Sheet({ close }: { close: () => void }) {
  const ref = useDialog(),
    [expanded, set] = useState(false)
  return (
    <dialog
      ref={ref}
      className="sheet"
      onCancel={close}
      aria-label="Menu"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) close()
      }}
    >
      <div className="flex">
        <Brand poster />
        <button className="menubtn" onClick={close}>
          Close ×
        </button>
      </div>
      <nav>
        <Link to="/works">
          Work<sup>({two(projects.length)})</sup>
        </Link>
        <Link to="/about">About</Link>
        <button aria-expanded={expanded} aria-controls="sublist" onClick={() => set(!expanded)}>
          Services<sup>({two(services.length)})</sup>
          <span>{expanded ? '−' : '+'}</span>
        </button>
        <div id="sublist" hidden={!expanded}>
          <Link to="/services">All services</Link>
          {services.map((s) => (
            <Link key={s.id} to={'/services#' + s.id}>
              {s.name}
            </Link>
          ))}
        </div>
        <Link to="/contact">Contact</Link>
      </nav>
      <Pill to="/contact" tone="accent">
        Start a project
      </Pill>
      <div className="flex sheet-end"><p className="mono"><LiveClock compact /></p><Out href={profile.behance}>Behance</Out></div>
    </dialog>
  )
}
function ServicesDropdown() {
  const [active, setActive] = useState(0),
    [open, set] = useState(false)
  const area = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    timer = useRef(0)
  const location = useLocation()
  const cancel = () => clearTimeout(timer.current)
  const close = () => {
    cancel()
    set(false)
  }
  useEffect(() => {
    close()
    return cancel
  }, [location])
  useEffect(() => {
    const out = (e: Event) => {
      if (!area.current?.contains(e.target as Node)) close()
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        close()
        trigger.current?.focus()
      }
    }
    const onScroll = () => { if (open) close() }
    window.addEventListener('scroll',onScroll,{passive:true})
    document.addEventListener('pointerdown', out)
    document.addEventListener('focusin', out)
    document.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('scroll',onScroll)
      document.removeEventListener('pointerdown', out)
      document.removeEventListener('focusin', out)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div
      className="drop"
      ref={area}
      onPointerEnter={(e) => {
        cancel()
        if (e.pointerType === 'mouse') timer.current = window.setTimeout(() => set(true), 200)
      }}
      onPointerLeave={() => {
        cancel()
        if (!area.current?.querySelector(':focus-visible'))
          timer.current = window.setTimeout(close, 180)
      }}
    >
      <button
        ref={trigger}
        className={location.pathname === '/services' ? 'active' : ''}
        aria-expanded={open}
        aria-controls="choices"
        onClick={() => {
          cancel()
          set(!open)
        }}
      >
        Services <i />
      </button>
      <div id="choices" className="choices" hidden={!open}>
        <div>
          {services.map((s, i) => (
            <Link
              key={s.id}
              onFocus={() => setActive(i)}
              onPointerEnter={() => setActive(i)}
              className={i === active ? 'current' : ''}
              to={'/services#' + s.id}
            >
              <span className="mono">{two(i + 1)}</span>
              <span>
                {s.name}
                <small>{s.hint}</small>
              </span>
              <Disc />
            </Link>
          ))}
        </div>
        <div>
          <ServiceArt i={active} />
          <div className="flex">
            <Link to="/services" className="uline">
              All services
            </Link>
            <Pill to="/contact" tone="accent">
              Start a project
            </Pill>
          </div>
        </div>
      </div>
    </div>
  )
}
export function Header() {
  const { pathname } = useLocation(),
    home = pathname === '/'
  const [show, set] = useState(!home)
  useLayoutEffect(() => {
    const stage = document.querySelector('.poster')
    if (!home || !stage) {
      set(true)
      return
    }
    let pending = 0
    let lastShown: boolean | null = null
    const apply = () => {
      pending = 0
      const next = stage.getBoundingClientRect().bottom <= 64
      if (next !== lastShown) {
        lastShown = next
        set(next)
      }
    }
    const update = () => {
      if (!pending) pending = requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      cancelAnimationFrame(pending)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [home, pathname])
  const bar = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!show || !bar.current) return
    const head = bar.current
    const main = document.querySelector<HTMLElement>('main')
    const footer = document.querySelector<HTMLElement>('footer')
    const darkNodes = Array.from(
      document.querySelectorAll<HTMLElement>('.dark,.process .cover,.photo,.leadart,.panels'),
    )
    let pending = 0
    let lastScrolled: boolean | null = null
    let lastInverted: boolean | null = null
    const apply = () => {
      pending = 0
      const scrolled = window.scrollY > 72
      if (scrolled !== lastScrolled) {
        lastScrolled = scrolled
        head.classList.toggle('has-scrolled', scrolled)
      }
      // Check visible dark sections at (55, 36); ignore sticky footer while main still covers it.
      let inverted = false
      const mainBottom = main ? main.getBoundingClientRect().bottom : 0
      const footerExposed = Boolean(footer && mainBottom < 36)
      if (footerExposed && footer) {
        const fr = footer.getBoundingClientRect()
        if (fr.top <= 36 && fr.bottom >= 36 && fr.left <= 55 && fr.right >= 55) {
          inverted = true
        }
      }
      if (!inverted && mainBottom >= 36) {
        for (let i = 0; i < darkNodes.length; i++) {
          const node = darkNodes[i]
          if (footer && footer.contains(node)) continue
          const r = node.getBoundingClientRect()
          if (r.top <= 36 && r.bottom >= 36 && r.left <= 55 && r.right >= 55) {
            inverted = true
            break
          }
        }
      }
      if (inverted !== lastInverted) {
        lastInverted = inverted
        head.classList.toggle('is-inverted', inverted)
      }
    }
    const mark = () => { if (!pending) pending = requestAnimationFrame(apply) }
    apply()
    window.addEventListener('scroll', mark, { passive: true })
    window.addEventListener('resize', mark, { passive: true })
    return () => {
      window.removeEventListener('scroll', mark)
      window.removeEventListener('resize', mark)
      cancelAnimationFrame(pending)
    }
  }, [show, pathname])
  return show ? (
    <header ref={bar} className={home ? 'bar home-bar' : 'bar'}>
      <Brand />
      <div className="desk">
        <nav>
          <NavLink to="/works">Works</NavLink>
          <ServicesDropdown />
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <Pill to="/contact" tone="accent">
          Start a project
        </Pill>
      </div>
      <MenuButton />
    </header>
  ) : null
}
export function Footer() {
  return (
    <footer className="dark">
      <div className="endNav">
        <div>
          <span className="mono">Say hello</span>
          <Link className="hello" to="/contact">
            Aman Mishra
            <Disc />
          </Link>
          <div className="footer-sub"><span><LiveClock /></span>UI/UX design and frontend development</div>
        </div>
        <nav aria-label="Footer">
          <div>
            <h2>Site</h2>
            <Link to="/">Home</Link>
            <Link to="/works">Work</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div>
            <h2>Services</h2>
            {services.map((s) => (
              <Link key={s.id} to={'/services#' + s.id}>
                {s.name}
              </Link>
            ))}
          </div>
          <div>
            <h2>Follow</h2>
            <a className="socialLink social-github" target="_blank" rel="noopener noreferrer" href={profile.github}>
              <svg className="socialIcon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61a3.18 3.18 0 0 0-1.33-1.75c-1.09-.74.08-.73.08-.73a2.52 2.52 0 0 1 1.84 1.24 2.55 2.55 0 0 0 3.49 1 2.56 2.56 0 0 1 .76-1.6c-2.66-.3-5.47-1.33-5.47-5.93a4.64 4.64 0 0 1 1.24-3.22 4.3 4.3 0 0 1 .12-3.18s1.01-.32 3.3 1.23a11.38 11.38 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23a4.3 4.3 0 0 1 .12 3.18 4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.81 5.62-5.48 5.92a2.86 2.86 0 0 1 .81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 .5Z" />
              </svg>
              <span>GitHub</span>
              <span className="socialArrow" aria-hidden="true">↗</span>
              <span className="sr"> (opens in a new tab)</span>
            </a>
            <a className="socialLink social-behance" target="_blank" rel="noopener noreferrer" href={profile.behance}>
              <svg className="socialIcon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M10.1 11.1c.9-.5 1.4-1.3 1.4-2.4 0-2-1.5-3.2-3.9-3.2H2v13h5.8c2.6 0 4.3-1.4 4.3-3.8 0-1.6-.7-2.9-2-3.6zM4.7 7.8h2.6c1 0 1.6.5 1.6 1.3s-.6 1.3-1.6 1.3H4.7V7.8zm2.9 8.4H4.7v-3.1h2.9c1.2 0 1.8.6 1.8 1.5s-.6 1.6-1.8 1.6zM15.6 6.2h5v1.6h-5V6.2zm2.5 2.7c-2.8 0-4.7 2-4.7 4.9 0 3 1.9 4.9 4.8 4.9 2.2 0 3.7-1.1 4.2-2.9h-2.3c-.3.6-.9 1-1.8 1-1.3 0-2.1-.8-2.2-2.2h6.6c.1-.3.1-.7.1-1.1-.1-2.8-1.9-4.6-4.7-4.6zm-2 3.8c.1-1.2.9-1.9 2-1.9 1.2 0 1.9.7 2 1.9h-4z" />
              </svg>
              <span>Behance</span>
              <span className="socialArrow" aria-hidden="true">↗</span>
              <span className="sr"> (opens in a new tab)</span>
            </a>
            <a className="socialLink social-linkedin" target="_blank" rel="noopener noreferrer" href={profile.linkedin}>
              <svg className="socialIcon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
              </svg>
              <span>LinkedIn</span>
              <span className="socialArrow" aria-hidden="true">↗</span>
              <span className="sr"> (opens in a new tab)</span>
            </a>
            <a className="socialLink social-instagram" target="_blank" rel="noopener noreferrer" href={profile.instagram}>
              <svg className="socialIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
              </svg>
              <span>Instagram</span>
              <span className="socialArrow" aria-hidden="true">↗</span>
              <span className="sr"> (opens in a new tab)</span>
            </a>
          </div>
        </nav>
      </div>
      <Fit footer />
      <div className="flex footer-bottom">
        <span className="footer-copy">
          © {new Date().getFullYear()} Aman Mishra
        </span>
        <div className="footer-bottom-right">
          <div className="footer-legal-links">
            <Link className="footer-legal" to="/privacy">Privacy</Link>
            <Link className="footer-legal" to="/privacy#terms">Terms</Link>
          </div>
          <button
            onClick={() => {
              window.scrollTo({
                top: 0,
                behavior: matchMedia('(prefers-reduced-motion:reduce)').matches
                  ? 'instant'
                  : 'smooth',
              })
              document.getElementById('main')?.focus({ preventScroll: true })
            }}
          >
            Back to top
            <Disc />
          </button>
        </div>
      </div>
    </footer>
  )
}
