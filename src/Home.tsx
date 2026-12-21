import { useRef, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { count, featured, profile, education, tools, projects, asset } from './data'
import { delay, Art, Fit, Portrait, Avatar, Pill, CV, Out, Heading, Disc, LiveClock } from './ui'
import { Brand, MenuButton } from './chrome'
import { Help, Process } from './Services'
import { Selected } from './Work'
import { Kite, Opening, Thread, ResumePulse } from './Details'
import { KindWords } from './GlobeTestimonials'
import { PhotoTrail } from './PhotoTrail'
let opening = true
function Poster() {
  const { hash, key } = useLocation()
  const [enter] = useState(() => {
    if (
      !opening ||
      hash ||
      key !== 'default' ||
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type ===
      'back_forward'
    )
      return false
    try {
      if (sessionStorage.getItem('amanIntro')) return false
      sessionStorage.setItem('amanIntro', '1')
    } catch { }
    return true
  })
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    opening = false
    const el = stage.current!.closest<HTMLElement>('.poster')!,
      art = el.querySelector<HTMLElement>('.art')!
    const fine = matchMedia('(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)')
    const reset = () => { art.style.translate = '' }
    const move = (e: PointerEvent) => {
      if (!fine.matches || e.pointerType !== 'mouse') return
      const x = e.clientX / innerWidth - .5
      art.style.translate = (x * 9).toFixed(2) + 'px 0'
    }
    fine.addEventListener('change', reset)
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    return () => {
      fine.removeEventListener('change', reset)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
    }
  }, [])
  return (
    <section className={'poster ' + (enter ? 'enter' : '')} aria-label="Introduction">
      {enter && <Opening />}
      <h1 className="sr">Aman Mishra, UI/UX Designer &amp; Frontend Developer</h1>
      <div className="stage" ref={stage}>
        <div className="flex">
          <Brand poster />
          <MenuButton />
        </div>
        <Fit />
        <Portrait slot="hero" />
        <div className="lower">
          <p className="micro">UI/UX Designer &amp; Frontend Developer</p>
          <div className="actions">
            <Pill to="/#works" tone="cream">
              View my work
            </Pill>
            <Link className="uline" to="/contact">
              Get in touch
            </Link>
          </div>
          <Link to="/works" className="concepts">
            <span aria-hidden="true">
              {featured.slice(0, 4).map((p) => (
                <Art key={p.slug} p={p} />
              ))}
              {projects.length > featured.length && <i>+{projects.length - featured.length}</i>}
            </span>
            <span>
              {count(featured.length)} Figma concept{featured.length !== 1 ? 's' : ''}
              <br />
              Explore the case studies
            </span>
          </Link>
        </div>
      </div>
      <div className="rail">
        <nav aria-label="Main">
          {['Work', 'About', 'Services', 'Contact'].map((s, i) => (
            <Link className="uline" key={s} to={i ? '/' + s.toLowerCase() : '/works'}>
              {s}
            </Link>
          ))}
        </nav>
        <div className="intro">
          <p>
            Hi, I’m <em>Aman</em>. I design in <em>Figma</em> and build the interactions in code.
          </p>
          <ul className="micro">
            <li>Responsive web design</li>
            <li>Interactive prototypes</li>
            <li>Frontend development</li>
          </ul>
        </div>
        <div className="cv">
          <span className="micro">Résumé</span>
          <div>
            <b>Aman Mishra</b>
            <p>UI/UX Designer &amp; Frontend Developer</p>
            {profile.cv ? <a className="pill" href={asset(profile.cv)} download>Download CV<Disc /></a> : <Pill to="/#resume">View résumé</Pill>}
          </div>
          {profile.cv && <Out href={asset(profile.cv)} style="uline pdf">View PDF · 1 page</Out>}
          <div className="placeLine">
            <div><b className="micro">{profile.available || 'Local time zone'}</b><LiveClock /></div>
          </div>
        </div>
      </div>
    </section>
  )
}
const paths = [
  'M12 9H8a4 4 0 0 1 0-8h8a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h4V1m0 16a4 4 0 1 0 0 .1M8 17a3 3 0 1 0 4 3v-3M16 9a4 4 0 1 0 .1 0',
  'M2 3h20v18H2zM2 9h20M9 9v12',
  'M5 2l16 10-16 10z',
  'M12 1l5 5-5 5-5-5zm6 6 5 5-5 5-5-5zm-12 0 5 5-5 5-5-5zm6 6 5 5-5 5-5-5z',
  'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  'M3 3h18v18H3zm7 6v8H7m11-8h-4v4h4v4h-4',
]
function Intro() {
  return (
    <section className="section introBlock" id="introduction">
      <PhotoTrail />
      <h2 className="statement">
        {'I design the moment someone picks a finish, checks a size or books a table.'
          .split(' ')
          .map((w, i) => (
            <span key={i} style={delay(i)} className={i >= 5 ? 'muted' : ''}>
              {w}{' '}
            </span>
          ))}
      </h2>
      <ul className="tools" data-rise>
        {tools.map((t, i) => (
          <li key={t}>
            <Link to={i === 0 ? '/works?view=grid' : i < 4 ? '/services#' + ['web', 'ui-ux', 'prototyping', 'ui-ux'][i] : '/works?type=frontend'}>
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinejoin="round"
                strokeLinecap="round"
                fill="none"
                aria-hidden="true"
              >
                <path d={paths[i]} />
              </svg>
              {t}
            </Link>
          </li>
        ))}
      </ul>
      <div className="columns">
        {[
          [
            'What I design',
            'Product pages, online stores and booking flows that help people make a decision.',
          ],
          [
            'How I work',
            'I map the steps, test the interaction in Figma and use code when the browser is the best place to try it.',
          ],
          [
            'What I check',
            'I try changing a selection, going back a step and using the smallest screen. Those moments shape the final design.',
          ],
        ].map(([title, text], i) => (
          <div data-rise key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
            {i === 2 && (
              <Link className="uline" to="/about">
                About me
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
const bio =
  'I’m studying for my Master of Computer Applications at SIES College of Management Studies. I design in Figma and build in the browser. My background in web design and development makes me curious about the little things, like whether a size stays selected when someone changes their mind.'
function Profile({ full = false }: { full?: boolean }) {
  return (
    <section id="about" className="section aboutBlock bio">
      <Kite />
      <div className="photo" data-rise>
        <Portrait slot="about" />
      </div>
      <div data-rise>
        <h2>
          {full ? <>From test cases <span>to design decisions.</span></> :
            <>I’m Aman. <span>I like to see what happens on the second tap.</span></>}
        </h2>
        <p>{bio}</p>
        {!full && (
          <Link to="/about" className="uline">
            More about me
          </Link>
        )}
      </div>
    </section>
  )
}
const skillIcons: Record<string, { slug: string; icon: React.ReactNode }> = {
  Figma: {
    slug: 'figma',
    icon: (
      <svg viewBox="-9.5 0 57 57" aria-hidden="true">
        <path fill="currentColor" d="M9.5 19H19V0H9.5a9.5 9.5 0 0 0 0 19zM19 0h9.5a9.5 9.5 0 0 1 0 19H19zM9.5 38H19V19H9.5a9.5 9.5 0 0 0 0 19zM9.5 57A9.5 9.5 0 0 0 19 47.5V38H9.5a9.5 9.5 0 0 0 0 19z" />
        <circle cx="28.5" cy="28.5" r="9.5" fill="currentColor" />
      </svg>
    ),
  },
  Framer: {
    slug: 'framer',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M4 1h16v7.33h-8zm0 7.33h8l8 7.34H4zm0 7.34h8V23z" />
      </svg>
    ),
  },
  Behance: {
    slug: 'behance',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M10.1 11.1c.9-.5 1.4-1.3 1.4-2.4 0-2-1.5-3.2-3.9-3.2H2v13h5.8c2.6 0 4.3-1.4 4.3-3.8 0-1.6-.7-2.9-2-3.6zM4.7 7.8h2.6c1 0 1.6.5 1.6 1.3s-.6 1.3-1.6 1.3H4.7V7.8zm2.9 8.4H4.7v-3.1h2.9c1.2 0 1.8.6 1.8 1.5s-.6 1.6-1.8 1.6zM15.6 6.2h5v1.6h-5V6.2zm2.5 2.7c-2.8 0-4.7 2-4.7 4.9 0 3 1.9 4.9 4.8 4.9 2.2 0 3.7-1.1 4.2-2.9h-2.3c-.3.6-.9 1-1.8 1-1.3 0-2.1-.8-2.2-2.2h6.6c.1-.3.1-.7.1-1.1-.1-2.8-1.9-4.6-4.7-4.6zm-2 3.8c.1-1.2.9-1.9 2-1.9 1.2 0 1.9.7 2 1.9h-4z" />
      </svg>
    ),
  },
  'user flows': {
    slug: 'flows',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="5" cy="6" r="2.5" />
        <circle cx="19" cy="6" r="2.5" />
        <circle cx="12" cy="18" r="2.5" />
        <path d="M7.5 6h9M6.3 8.2 10.6 15.8M17.7 8.2l-4.3 7.6" />
      </svg>
    ),
  },
  wireframing: {
    slug: 'wireframing',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="3.5" width="19" height="17" rx="2.5" />
        <path d="M2.5 9h19M9 9v11.5" />
      </svg>
    ),
  },
  'responsive design': {
    slug: 'responsive',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="4.5" width="11.5" height="10" rx="1.8" />
        <path d="M5 18h6.5M8.25 14.5V18" />
        <rect x="16" y="7" width="6" height="11" rx="1.5" />
        <path d="M18.8 15.6h.4" />
      </svg>
    ),
  },
  prototyping: {
    slug: 'prototyping',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M6 3.8a1 1 0 0 1 1.52-.85l13 8.2a1 1 0 0 1 0 1.7l-13 8.2A1 1 0 0 1 6 20.2z" />
      </svg>
    ),
  },
  HTML: {
    slug: 'html',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7.5 6.5 2 12l5.5 5.5M16.5 6.5 22 12l-5.5 5.5M14 4l-4 16" />
      </svg>
    ),
  },
  CSS: {
    slug: 'css',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5" />
      </svg>
    ),
  },
  'Tailwind CSS': {
    slug: 'tailwind',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z" />
      </svg>
    ),
  },
  JavaScript: {
    slug: 'js',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d="M2 2h20v20H2zm10.2 15.1c.36.7 1.07 1.24 2.18 1.24 1.2 0 1.98-.6 1.98-1.44 0-1-.79-1.35-2.11-1.93l-.72-.31c-2.09-.89-3.48-2.01-3.48-4.38 0-2.18 1.66-3.84 4.26-3.84 1.85 0 3.18.64 4.13 2.33l-2.26 1.45c-.5-.89-1.03-1.24-1.87-1.24-.85 0-1.39.54-1.39 1.24 0 .87.54 1.22 1.79 1.76l.72.31c2.46 1.06 3.85 2.13 3.85 4.56 0 2.61-2.05 4.04-4.81 4.04-2.7 0-4.44-1.28-5.29-2.97zm-4.5.24c.28.5.54.92 1.15.92.59 0 .96-.23.96-1.12V10.6h2.66v6.56c0 2.41-1.41 3.5-3.48 3.5-1.87 0-2.95-.97-3.5-2.13z" />
      </svg>
    ),
  },
}
function Resume() {
  return (
    <section id="resume" className="section">
      <Heading title="My résumé">
        <p>A short look at my education, projects and the tools I use.</p>
      </Heading>
      <div className="resumeGrid">
        <div className="dark" data-rise>
          <ResumePulse />
          <span className="mono">Aman Mishra</span>
          <h3>UI/UX designer focused on web design and frontend development.</h3>
          <div className="actions">
            <CV />
          </div>
          <span className="mono">PDF · 1 page · India</span>
        </div>
        <dl>
          {education.map(([label, name, place]) => (
            <div key={label} data-rise>
              <dt>{label}</dt>
              <dd>
                {label === 'Skills' ? (
                  <ul className="tags skillTags">
                    {name.split(', ').map((x) => {
                      const meta = skillIcons[x]
                      return (
                        <li key={x} className={meta ? `skill-${meta.slug}` : undefined} tabIndex={0}>
                          {meta && <span className="skillIcon">{meta.icon}</span>}
                          <span className="skillLabel" data-text={x}>
                            <span>{x}</span>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <>{label === 'Projects' ? <Link to="/works">{name}</Link> : name}{place && <small>{place}</small>}</>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flowers" aria-hidden="true" />
    </section>
  )
}
function FAQ() {
  const [active, set] = useState(0)
  const qa = [
    [
      'What kind of work do you do?',
      'I design responsive websites, product pages and flows such as checkout and reservations.',
    ],
    [
      'Can I explore your Figma work?',
      <>
        Each{' '}
        <Link to="/works" className="uline">
          design concept
        </Link>{' '}
        links to its Figma design. ORVANE and ROVE have desktop and mobile prototypes. You can also try the ROVE storefront in your browser.
      </>,
    ],
    [
      'Do you build the interactions too?',
      'Yes. I use HTML, CSS and JavaScript to try interactions such as a synchronised audio player or an updating order total.',
    ],
    [
      'How do you design for phones?',
      'I check tap targets, reading order and what stays visible when a screen gets narrow.',
    ],
    [
      'What would you need to start?',
      'A brief description of the product, who it’s for, what you want people to do and any deadline you have.',
    ],
    [
      'Where can I find your résumé?',
      <>
        You can{' '}
        {profile.cv
          ? 'view or download a one-page PDF'
          : 'read about my education, projects and skills'}{' '}
        in the{' '}
        <Link className="uline" to="/#resume">
          résumé section
        </Link>
        .
      </>,
    ],
  ]
  return (
    <section className="section faq">
      <div>
        <h2 data-rise>
          A few <br />questions
        </h2>
        <div className="question">
          <Avatar />
          <div>
            Still deciding? Tell me about your project and what you’d like to try.
            <br />
            <Link className="uline" to="/contact">
              Get in touch
            </Link>
          </div>
        </div>
      </div>
      <div>
        {qa.map(([q, a], i) => (
          <div key={i} className="qa">
            <h3>
              <button
                onClick={() => set(active === i ? -1 : i)}
                aria-expanded={active === i}
                aria-controls={'answer' + i}
              >
                {q}
                <span aria-hidden="true">{active === i ? '−' : '+'}</span>
              </button>
            </h3>
            <div
              className="answer"
              id={'answer' + i}
              aria-hidden={active !== i}
              inert={active !== i}
            >
              <div>
                <p>{a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
export function Close() {
  return (
    <section className="section close">
      <div className="dark">
        <Thread />
        <h2 data-rise>
          Have a project in mind? <em>Let’s talk.</em>
        </h2>
        <div className="flex">
          <Pill to="/contact" tone="accent">
            Start a project
          </Pill>
          <div className="availNote">
            <span className="availLine">
              <i className="availDot" aria-hidden="true" />
              Available for projects
            </span>
            <a
              className="emailLink"
              href={'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(profile.email)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{profile.email}</span>
              <span className="emailArrow" aria-hidden="true">↗</span>
              <span className="sr"> (opens Gmail in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
      <div className="photo" data-rise>
        <Portrait slot="closing" />
      </div>
    </section>
  )
}
export function Home() {
  return (
    <>
      <Poster />
      <div className="wrap">
        <Intro />
        <Selected />
        <Help />
        <Process />
        <Profile />
        <Resume />
        <KindWords />
        <FAQ />
        <Close />
      </div>
    </>
  )
}
const aboutStack = [
  ['Figma', 'UI/UX'],
  ['Framer', 'Web'],
  ['Wix Studio', 'CMS'],
  ['HTML', 'Markup'],
  ['CSS', 'Layout'],
  ['Tailwind CSS', 'System'],
  ['JavaScript', 'Logic'],
]

const aboutValues = [
  [
    'Clarity. Every decision brings focus.',
    'Layouts, words and motion that point visitors to what they came for.',
  ],
  [
    'Precision. From layout to motion.',
    'Spacing, type scale and hover states built to stay sharp on every screen.',
  ],
  [
    'Purpose. Each choice supports a goal.',
    'Flows and interactions shaped around the task a visitor came to finish.',
  ],
  [
    'Performance. Fast, fluid, reliable.',
    'Lightweight builds, smooth scroll and responsive checks from 320 px up.',
  ],
]

export function About() {
  const heroBandRef = useRef<HTMLDivElement>(null)
  const valuesRef = useRef<HTMLElement>(null)

  // Ultra-smooth damped scroll-linked expanding hero image (left mono text fades out as image expands to full width)
  // + progressive word-by-word reveal on "What I hold to".
  useEffect(() => {
    const band = heroBandRef.current
    const values = valuesRef.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const rows = values ? Array.from(values.querySelectorAll<HTMLElement>('.hold-row')) : []
    let raf = 0
    let last = 0
    const range = () => Math.max(240, innerHeight * 0.48)
    const getTarget = () =>
      reduce.matches ? 1 : Math.max(0, Math.min(1, window.scrollY / range()))
    let curExpand = getTarget()

    const applyBand = (raw: number) => {
      if (!band) return
      const eased = 1 - Math.pow(1 - raw, 2.15)
      band.style.setProperty('--expand', eased.toFixed(4))
    }

    const updateWords = () => {
      rows.forEach((row) => {
        const r = row.getBoundingClientRect()
        const p = reduce.matches
          ? 1
          : Math.max(0, Math.min(1, (innerHeight * 0.88 - r.top) / (innerHeight * 0.34)))
        row.style.setProperty('--hold-p', p.toFixed(3))
        row.querySelectorAll<HTMLElement>('.hold-word').forEach((word, i, all) => {
          const start = (i / all.length) * 0.72
          const end = start + 0.32
          const wp = Math.max(0, Math.min(1, (p - start) / (end - start)))
          word.style.opacity = (0.2 + wp * 0.8).toFixed(3)
        })
      })
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 1 / 60
      last = now
      const target = getTarget()
      const diff = target - curExpand
      if (Math.abs(diff) < 0.0005) {
        curExpand = target
        applyBand(curExpand)
        updateWords()
        raf = 0
        last = 0
        return
      }
      // Silky frame-rate-independent exponential smoothing for the expanding image slide
      const factor = 1 - Math.exp(-6.2 * dt)
      curExpand += diff * factor
      applyBand(curExpand)
      updateWords()
      raf = requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (!raf) {
        last = 0
        raf = requestAnimationFrame(tick)
      }
    }

    applyBand(curExpand)
    updateWords()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <div className="wrap inner aboutPage">
      <section className="lead">
        <h1>I design in Figma. Then I try it in the browser.</h1>
        <div>
          <p>
            I’m Aman, a UI/UX designer and frontend developer based in India. I make the details of
            an interaction easier to see and test.
          </p>
          <Pill to="/contact" tone="accent">Start a project</Pill>
        </div>
      </section>

      <div ref={heroBandRef} className="about-hero-band" style={{ '--expand': 0 } as React.CSSProperties}>
        <div className="about-hero-meta mono">
          <b>Aman Mishra</b>
          <br />
          UI/UX designer and frontend developer
          <br />
          <LiveClock compact />
          <br />
          <br />
          {featured.length} Figma concepts
          <br />
          {projects.length - featured.length} frontend projects
        </div>
        <div className="about-hero-clip">
          <img
            src={asset('portfolio/about/hero-studio.jpg')}
            alt="Aman Mishra designing a responsive website interface in Figma at his studio desk"
          />
        </div>
      </div>

      {/* Image 3: One person, start to finish */}
      <section className="section about-story">
        <h2 data-rise>
          One person,<br />
          start to finish
        </h2>
        <div className="about-story-body" data-rise>
          <p className="about-story-lead">
            I’m studying for my Master of Computer Applications at SIES College of Management Studies
            and working across UI/UX design, web design and frontend development.
          </p>
          <p>
            Every project starts with clear goals, your user flow and the smallest details that
            actually change how a screen feels. Then I design every layout mobile first, build
            interactive prototypes in Figma and test them straight in the browser.
          </p>
          <p>
            From Framer and Wix Studio sites to clean HTML, CSS, Tailwind CSS and JavaScript, I
            focus on keeping the work responsive, quick to load and easy to update.
          </p>
          <div className="about-stack-grid">
            {aboutStack.map(([name, role]) => (
              <div key={name}>
                <b>{name}</b>
                <span className="mono">{role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Image 4: What I hold to (scroll-linked progressive word reveal) */}
      <section ref={valuesRef} className="section about-values">
        <div className="about-values-head">
          <h2>What I hold to</h2>
          <p>Four things every project has to get right before it goes live.</p>
        </div>
        <div className="hold-list">
          {aboutValues.map(([title, note], i) => (
            <div key={title} className="hold-row">
              <span className="mono hold-num">0{i + 1} / 04</span>
              <h3>
                {title.split(' ').map((word, wi) => (
                  <span key={wi} className="hold-word">{word} </span>
                ))}
              </h3>
              <p className="hold-note">{note}</p>
            </div>
          ))}
        </div>
      </section>

      <Close />
    </div>
  )
}
