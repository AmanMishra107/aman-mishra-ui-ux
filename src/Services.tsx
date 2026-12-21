import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { services, processSteps, two, related, asset, profile } from './data'
import { Heading, Pill } from './ui'
import { Weave, WireframePattern, QuoteMesh } from './Details'
import { Mockup } from './Mockup'
export function ServiceArt({ i }: { i: number }) {
  return <Mockup p={related(i)} />
}
export function Help() {
  const [active, set] = useState(0)
  return (
    <section className="section" id="services">
      <Heading title="What I can help with">
        <p>From a rough user flow to the details of a working interface.</p>
        <Link className="uline" to="/services">
          All services
        </Link>
      </Heading>
      <div className="help">
        <div className="service-rows" style={{'--active': active, '--rows':services.length} as React.CSSProperties}>
          {services.map((s, i) => (
            <Link
              key={s.id}
              className={i === active ? 'active' : ''}
              onFocus={() => set(i)}
              onPointerEnter={() => set(i)}
              to={'/services#' + s.id}
            >
              <span className="mono">
                {two(i + 1)}
                <small aria-hidden="true">
                  {new Intl.NumberFormat('hi-IN-u-nu-deva', { minimumIntegerDigits: 2 }).format(
                    i + 1,
                  )}
                </small>
              </span>
              <div>
                <h3>{s.name}</h3>
                <p>{s.hint}</p>
              </div>
              <ServiceArt i={i} />
            </Link>
          ))}
        </div>
        <div className="preview">
          {services.map((s, i) => (
            <div key={s.id} aria-hidden={active !== i} className={active === i ? 'on' : ''}>
              <ServiceArt i={i} />
            </div>
          ))}
          <span className="mono">
            {two(active + 1)} / {two(services.length)}
          </span>
        </div>
      </div>
    </section>
  )
}
export function Process() {
  return (
    <section className="section">
      <Heading title="How I take an idea to a working screen">
        <p>I start with the choice a visitor needs to make and test it on a working screen.</p>
      </Heading>
      <div className="process">
        {processSteps.map(([title, result, text], i) => (
          <div key={title} data-rise className={i === 0 || i === 3 ? 'dark' : ''}>
            {(i === 0 || i === 3) && <div className="cover"><img src={asset(i ? 'portfolio/refine.jpg' : 'portfolio/discover.jpg')} alt="" loading="lazy" /></div>}
            {i === 1 && <WireframePattern />}
            {i === 2 && <Weave />}
            <div className="flex mono">
              <span>{two(i + 1)}</span>
              <span aria-hidden="true" className="indic">{new Intl.NumberFormat('hi-IN-u-nu-deva',{minimumIntegerDigits:2}).format(i+1)}</span>
              {result}
            </div>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

const platforms: { name: string; desc: string; icon: React.ReactNode }[] = [
  {
    name: 'Figma',
    desc: 'Interface design, auto-layout systems and clickable prototypes.',
    icon: (
      <svg viewBox="-9.5 0 57 57" aria-hidden="true">
        <path fill="currentColor" d="M9.5 19H19V0H9.5a9.5 9.5 0 0 0 0 19zM19 0h9.5a9.5 9.5 0 0 1 0 19H19zM9.5 38H19V19H9.5a9.5 9.5 0 0 0 0 19zM9.5 57A9.5 9.5 0 0 0 19 47.5V38H9.5a9.5 9.5 0 0 0 0 19z" />
        <circle cx="28.5" cy="28.5" r="9.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'Framer',
    desc: 'Design-led marketing sites with smooth motion you update visually.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M4 1h16v7.33h-8zm0 7.33h8l8 7.34H4zm0 7.34h8V23z" />
      </svg>
    ),
  },
  {
    name: 'Wix Studio',
    desc: 'Responsive visual sites with built-in CMS and hosting included.',
    icon: (
      <svg viewBox="0 0 56 22" aria-hidden="true">
        <path fill="currentColor" d="M1.2 2h4.1l3.1 11.4L11.7 2h3.4l3.3 11.4L21.5 2h4.1l-5 17.5h-4l-3.2-10.8-3.2 10.8h-4L1.2 2zm26.4 0h3.9v17.5h-3.9V2zm6.4 0h4.6l4.6 6.7L47.8 2h4.5l-6.8 9.2 6.8 8.3h-4.6l-4.5-5.8-4.5 5.8h-4.5l6.8-8.3L34 2z" />
      </svg>
    ),
  },
  {
    name: 'HTML',
    desc: 'Semantic, accessible markup structured cleanly for every device.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M3 2l1.64 18.4L12 22.5l7.36-2.1L21 2H3zm14.3 5.9H8.8l.2 2.3h8.1l-.6 6.8L12 18.2l-4.5-1.2-.3-3.4h2.2l.2 1.7 2.4.7 2.4-.7.3-2.9H7l-.6-6.7h11.1l-.2 2.2z" />
      </svg>
    ),
  },
  {
    name: 'CSS',
    desc: 'Fluid layouts, responsive grids and crisp micro-interactions.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M3 2l1.64 18.4L12 22.5l7.36-2.1L21 2H3zm14.1 6l-.2 2.2H9.6l.2 2.1h6.9l-.6 6.1-4.1 1.1-4.1-1.1-.3-3.1h2.2l.1 1.5 2.1.6 2.1-.6.2-2.4H7.8l-.6-6.4h9.9z" />
      </svg>
    ),
  },
  {
    name: 'Tailwind CSS',
    desc: 'Utility-first styling for consistent, fast UI systems.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z" />
      </svg>
    ),
  },
  {
    name: 'JavaScript',
    desc: 'Interactive states, shared controls and browser-tested flows.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d="M2 2h20v20H2zm10.2 15.1c.36.7 1.07 1.24 2.18 1.24 1.2 0 1.98-.6 1.98-1.44 0-1-.79-1.35-2.11-1.93l-.72-.31c-2.09-.89-3.48-2.01-3.48-4.38 0-2.18 1.66-3.84 4.26-3.84 1.85 0 3.18.64 4.13 2.33l-2.26 1.45c-.5-.89-1.03-1.24-1.87-1.24-.85 0-1.39.54-1.39 1.24 0 .87.54 1.22 1.79 1.76l.72.31c2.46 1.06 3.85 2.13 3.85 4.56 0 2.61-2.05 4.04-4.81 4.04-2.7 0-4.44-1.28-5.29-2.97zm-4.5.24c.28.5.54.92 1.15.92.59 0 .96-.23.96-1.12V10.6h2.66v6.56c0 2.41-1.41 3.5-3.48 3.5-1.87 0-2.95-.97-3.5-2.13z" />
      </svg>
    ),
  },
]

const groups = {
  Design: ['User flows', 'Wireframes', 'Responsive design', 'Figma components', 'Interface design'],
  Prototype: [
    'Interactive prototypes',
    'Selection states',
    'Checkout flows',
    'Booking flows',
    'Interaction design',
  ],
  Frontend: [
    'HTML',
    'CSS',
    'Tailwind CSS',
    'JavaScript',
    'Functional testing',
    'Regression testing',
  ],
}

const runSteps = [
  ['Week 1', 'Discover', 'Clear goals, your audience and the main user flow set down before a single pixel moves.'],
  ['Weeks 2 to 3', 'Design', 'Every layout mobile first, every page and state reviewed with you in the browser.'],
  ['Weeks 3 to 5', 'Build', 'Pixel-perfect and fast, in Figma, Framer, Wix Studio or clean frontend code.'],
  ['Week 6', 'Launch & grow', 'A calm launch day, followed by polish, checks and updates as your site grows.'],
]

const quoteFaqs = [
  [
    'How involved do I need to be during the project?',
    'You only need to share your content, preferences and feedback at important stages. I handle the design, prototyping, build and responsive checks.',
  ],
  [
    'How long does it take to build a website?',
    'Most projects are completed within 2 to 6 weeks, depending on the number of pages, design direction and required interactions.',
  ],
  [
    'Do you provide support after launch?',
    'Yes. I offer post-launch polish, content updates and layout checks so your site keeps performing smoothly on every screen.',
  ],
  [
    'Do you build responsive and e-commerce websites?',
    'Absolutely. Every site I design is fully responsive, including complete product pages, variant selectors and checkout flows.',
  ],
]

export function Services() {
  const [category, setCat] = useState('All')
  const [activeIndex, setActiveIndex] = useState(0)
  const showcaseRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const chapterRefs = useRef<(HTMLElement | null)[]>([])

  // Update active service + scroll-driven zoom in/out on the sticky visual frame (zero React re-renders for zoom).
  useEffect(() => {
    const stage = stageRef.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let activeIdx = 0

    const update = () => {
      raf = 0
      const focusY = innerHeight * 0.44
      let best = activeIdx
      let bestDist = Infinity
      let bestProgress = 0.5

      chapterRefs.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        const mid = r.top + r.height / 2
        const dist = Math.abs(mid - focusY)
        if (dist < bestDist) {
          bestDist = dist
          best = i
          bestProgress = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)))
        }
        // Subtle per-chapter scroll reveal strength
        const enter = Math.max(0, Math.min(1, (innerHeight * 0.92 - r.top) / (innerHeight * 0.45)))
        const exit = Math.max(0, Math.min(1, (r.bottom - innerHeight * 0.08) / (innerHeight * 0.35)))
        const presence = reduce.matches ? 1 : Math.min(enter, exit)
        el.style.setProperty('--ch-vis', presence.toFixed(3))
      })

      if (best !== activeIdx) {
        activeIdx = best
        setActiveIndex(best)
      }

      if (stage && !reduce.matches) {
        const zoom = 1 + Math.sin(bestProgress * Math.PI) * 0.085
        stage.style.setProperty('--svc-zoom', zoom.toFixed(4))
      } else if (stage) {
        stage.style.setProperty('--svc-zoom', '1')
      }
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  const activeService = services[activeIndex] ?? services[0]
  const activeProject = related(activeIndex)

  return (
    <div className="wrap inner servicesPage">
      <section className="lead">
        <h1>From first sketch to working interface.</h1>
        <div>
          <p>I design the steps, build the interaction and check how it behaves on a phone.</p>
          <Pill to="/contact" tone="accent">Start a project</Pill>
        </div>
      </section>

      <nav aria-label="Choose a service" className="strip svc-strip">
        {services.map((s, i) => (
          <Link
            key={s.id}
            to={'#' + s.id}
            aria-current={i === activeIndex ? 'location' : undefined}
          >
            <small className="mono">{two(i + 1)}</small>
            {s.name}
            <small className="mono">
              {['User flows', 'Responsive layouts', 'Interactive screens', 'Product to checkout', 'Browser builds', 'Responsive checks'][i]}
            </small>
          </Link>
        ))}
      </nav>

      {/* Split sticky-left visual / scrolling-right editorial text chapters */}
      <div ref={showcaseRef} className="svc-showcase">
        <div className="svc-sticky-col">
          <div ref={stageRef} className="svc-stage">
            <Link
              to={'/works/' + activeProject.slug}
              className="svc-stage-link"
              aria-label={'Explore ' + activeProject.name}
            >
              {services.map((s, i) => (
                <div
                  key={s.id}
                  className={'svc-slide' + (i === activeIndex ? ' is-active' : i < activeIndex ? ' is-prev' : '')}
                  aria-hidden={i !== activeIndex}
                >
                  <div className="svc-slide-inner">
                    <ServiceArt i={i} />
                  </div>
                </div>
              ))}
              <div className="svc-pill mono">
                <span>{two(activeIndex + 1)} / {two(services.length)}</span>
                <i aria-hidden="true">·</i>
                <span>{activeProject.name}</span>
              </div>
              <div className="svc-progress" aria-hidden="true">
                {services.map((s, i) => (
                  <span key={s.id} className={i === activeIndex ? 'on' : ''} />
                ))}
              </div>
            </Link>
          </div>
          <span className="sr" aria-live="polite">{activeService.name}</span>
        </div>

        <div className="svc-chapters">
          {services.map((s, i) => {
            const proj = related(i)
            return (
              <section
                id={s.id}
                key={s.id}
                ref={(el) => { chapterRefs.current[i] = el }}
                className={'svc-chapter' + (i === activeIndex ? ' is-active' : '')}
              >
                <div className="svc-chapter-mobile-art">
                  <Link to={'/works/' + proj.slug} className="caseLink" aria-label={'Explore ' + proj.name}>
                    <ServiceArt i={i} />
                  </Link>
                </div>

                <span className="mono svc-counter">
                  {two(i + 1)} / {two(services.length)}
                </span>
                <h2>{s.name}</h2>
                <p className="svc-lead">{s.problem}</p>

                <div className="svc-meta">
                  <div>
                    <span className="mono">Timing</span>
                    <b>{s.timing}</b>
                  </div>
                  <div>
                    <span className="mono">Built on</span>
                    <b>{s.builtOn}</b>
                  </div>
                </div>

                <ul className="svc-bullets">
                  {s.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <div className="svc-actions">
                  <Pill to="/contact">{s.cta}</Pill>
                  <Link className="uline" to={'/works/' + proj.slug}>
                    Explore {proj.name}
                  </Link>
                </div>
              </section>
            )
          })}
        </div>
      </div>

      {/* Platforms & Tools (Image 3 style with authentic logos) */}
      <section className="section svc-platforms" aria-labelledby="platforms-title">
        <Heading title="Tools & platforms" >
          <p>The design and build stack I use across client and personal projects.</p>
        </Heading>
        <div className="plat-list" id="platforms-title">
          {platforms.map((plat) => (
            <div className="plat-row" key={plat.name} data-rise>
              <div className="plat-brand">
                <span className="plat-logo" aria-hidden="true">{plat.icon}</span>
                <h3>{plat.name}</h3>
              </div>
              <p>{plat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Existing Capabilities filter section preserved */}
      <section className="section capabilities">
        <Heading title="Capabilities"><p>Explore the tools and techniques I use at each stage of a project.</p></Heading>
        <div className="filters">
          <div>
            {['All', ...Object.keys(groups)].map((t) => (
              <button key={t} aria-pressed={category === t} onClick={() => setCat(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite">
          {Object.entries(groups)
            .filter(([t]) => category === 'All' || t === category)
            .map(([t, items]) => (
              <div key={t}>
                <h3>{t}</h3>
                <ul className="tags">
                  {items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </section>

      {/* Image 4: How a project runs + Dark quote card with live geometric pattern */}
      <section className="section svc-runs">
        <Heading title="How a project runs">
          <p>A typical website takes two to six weeks, depending on scope and interactions.</p>
        </Heading>
        <div className="run-grid">
          {runSteps.map(([week, title, text], i) => (
            <div className="run-step" key={title} data-rise>
              <span className="mono">{two(i + 1)} · {week}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section svc-quote dark">
        <div className="svc-quote-left">
          <QuoteMesh />
          <h2>
            A clear quote,<br />
            <em>agreed up front.</em>
          </h2>
          <div className="svc-quote-cta">
            <Pill to="/contact" tone="accent">Tell me about your project</Pill>
            <a
              className="svc-quote-email"
              href={'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(profile.email)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {profile.email}
            </a>
          </div>
        </div>

        <div className="svc-quote-right">
          {quoteFaqs.map(([q, a]) => (
            <div className="svc-qa" key={q}>
              <h3>{q}</h3>
              <p>{a}</p>
            </div>
          ))}
          <div className="svc-avail">
            <i className="availDot" aria-hidden="true" />
            <span>Available for projects</span>
          </div>
        </div>
      </section>
    </div>
  )
}
