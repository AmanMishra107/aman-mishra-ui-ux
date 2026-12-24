import { useState, useLayoutEffect, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { asset, projects, frontend, featured, count, two, type Project, type Frame } from './data'
import { Art, Arrow, Out, Pill, Heading, useDialog, Wave } from './ui'
import { Mockup } from './Mockup'
import { Missing } from './main'
const showcase = [...featured, ...frontend]
function useStack() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!,
      items = Array.from(el.querySelectorAll('article')),
      mq = matchMedia(
        '(min-width:1024px) and (min-height:720px) and (prefers-reduced-motion:no-preference)',
      )
    let raf = 0,
      focusFrame = 0,
      inView = false,
      stack = false
    const surfaces = items.map((i) => i.firstElementChild as HTMLElement)
    const lastProgress = items.map(() => -1)
    const lastHidden = items.map(() => false)
    const paint = () => {
      raf = 0
      if (!stack) return
      const pos = items.map((i) => i.getBoundingClientRect())
      pos.forEach((r, i) => {
        const next = pos[i + 1]
        const raw = next ? Math.min(1, Math.max(0, 1 - (next.top - 96) / r.height)) : 0
        const p = Math.round(raw * 500) / 500
        if (Math.abs(p - lastProgress[i]) > 0.001) {
          lastProgress[i] = p
          surfaces[i].style.setProperty('--progress', String(p))
        }
        const hide = p > 0.99
        if (hide !== lastHidden[i]) {
          lastHidden[i] = hide
          items[i].style.pointerEvents = hide ? 'none' : ''
        }
      })
    }
    const scroll = () => {
      if (inView && stack && !raf) raf = requestAnimationFrame(paint)
    }
    const update = () => {
      stack =
        mq.matches &&
        surfaces.every((s) => s.offsetHeight + 116 <= innerHeight) &&
        !el.contains(document.activeElement)
      el.classList.toggle('stacked', stack)
      if (stack) scroll()
      else
        items.forEach((item, i) => {
          item.style.pointerEvents = ''
          surfaces[i].style.removeProperty('--progress')
        })
    }
    const focus = (e: FocusEvent) => {
      if ((e.target as HTMLElement).matches(':focus-visible')) {
        update()
          ; (e.target as HTMLElement).scrollIntoView({ block: 'nearest' })
      }
    }
    const blur = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node)) {
        cancelAnimationFrame(focusFrame)
        focusFrame = requestAnimationFrame(update)
      }
    }
    const visibility = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        if (inView) scroll()
      },
      { rootMargin: '160px 0px' },
    )
    visibility.observe(el)
    const resize = new ResizeObserver(update)
    surfaces.forEach((s) => resize.observe(s))
    el.addEventListener('focusin', focus)
    el.addEventListener('focusout', blur)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', update)
    mq.addEventListener('change', update)
    update()
    return () => {
      visibility.disconnect()
      resize.disconnect()
      cancelAnimationFrame(raf)
      cancelAnimationFrame(focusFrame)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', scroll)
      mq.removeEventListener('change', update)
      el.removeEventListener('focusin', focus)
      el.removeEventListener('focusout', blur)
    }
  }, [])
  return ref
}
function ProjectCard({ p, index }: { p: Project; index: number }) {
  return (
    <article id={p === frontend[0] ? "frontend-projects" : undefined}>
      <div className={'surface ' + p.theme + (index % 2 === 1 ? ' dark' : '')}>
        <div className="copy">
          <div className="flex mono">
            <span>
              {two(index + 1)} / {two(showcase.length)}
            </span>
            <span>{p.repoUrl ? 'Frontend' : index === 0 ? 'Case study' : p.type}</span>
          </div>
          <div>
            <h3>{p.name}</h3>
            <div className="mono">{p.title}</div>
            <p>{p.summary}</p>
            <ul className="tags">
              {p.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
          <div className="cardEnd">
            <div>
              <b>{p.metric[0]}</b>
              <span className="mono">{p.metric[1]}</span>
            </div>
            <div>
              <Pill to={'/works/' + p.slug} tone={index === 1 ? 'white' : ''}>
                View case study
              </Pill>
              {p.designUrl ? (
                <Out href={p.designUrl}>Open in Figma</Out>
              ) : (
                p.liveUrl && <span className="build-links"><Out href={p.liveUrl}>Live site</Out>{p.repoUrl && <Out href={p.repoUrl}>GitHub</Out>}</span>
              )}
            </div>
          </div>
        </div>
        <Link
          className="caseLink"
          to={'/works/' + p.slug}
          aria-label={'View ' + p.name + ' case study'}
        >
          <Mockup p={p} />
        </Link>
      </div>
    </article>
  )
}
export function Selected() {
  const ref = useStack()
  return (
    <section className="section" id="works">
      <Heading title="Selected work" num={two(showcase.length)}>
        <p>
          {count(featured.length)} Figma concepts and {count(frontend.length).toLowerCase()} frontend builds, from a watch selector to a fitness studio.
        </p>
        <div className="actions">
          <Link className="uline" to="/works">
            All {projects.length} projects
          </Link>
          {!!frontend.length && (
            <Link className="uline" to="/#frontend-projects">
              Frontend projects
            </Link>
          )}
        </div>
      </Heading>
      <div className="stack" ref={ref}>
        {showcase.map((p, index) => (
          <ProjectCard key={p.slug} p={p} index={index} />
        ))}
      </div>
      <p className="note">Figma may ask you to sign in or request access.</p>
      <div className="flowers" aria-hidden="true" />
    </section>
  )
}
const slugify = (s: string) => s.toLowerCase().replaceAll(' ', '-')
const types = ['All', ...new Set(projects.map((p) => p.type))]
export function Work() {
  const [params, setParams] = useSearchParams(),
    { search, state } = useLocation()
  useEffect(() => {
    if (state?.restore) {
      const id = requestAnimationFrame(() => {
        try {
          window.scrollTo(0, Number(sessionStorage.getItem('archive' + search)))
        } catch { }
      })
      return () => cancelAnimationFrame(id)
    }
  }, [state, search])
  const type = types.find((t) => slugify(t) === params.get('type')) || 'All',
    view = params.get('view') === 'grid' ? 'grid' : 'index'
  const shown = projects.filter((p) => type === 'All' || p.type === type)
  const [hovered, setHovered] = useState<Project | null>(null)
  const floatRef = useRef<HTMLDivElement>(null)
  const targetPos = useRef({ x: 0, y: 0 })
  const currentPos = useRef({ x: 0, y: 0 })
  const rafRef = useRef(0)
  const activeRef = useRef(false)

  const clampPos = (clientX: number, clientY: number) => {
    const w = 308
    const h = 212
    const pad = 16
    const rightSpace = innerWidth - clientX - 30
    const x = rightSpace >= w + pad
      ? clientX + 30
      : Math.max(pad, clientX - w - 28)
    const y = Math.max(92, Math.min(clientY - h / 2, innerHeight - h - pad))
    return { x, y }
  }

  const runFloat = () => {
    rafRef.current = 0
    const el = floatRef.current
    if (!el) return
    currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.2
    currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.2
    el.style.transform = `translate3d(${currentPos.current.x.toFixed(1)}px, ${currentPos.current.y.toFixed(1)}px, 0)`
    if (
      activeRef.current &&
      Math.abs(targetPos.current.x - currentPos.current.x) +
      Math.abs(targetPos.current.y - currentPos.current.y) > 0.5
    ) {
      rafRef.current = requestAnimationFrame(runFloat)
    }
  }

  const onRowEnter = (e: React.PointerEvent<HTMLAnchorElement>, p: Project) => {
    if (view === 'grid' || e.pointerType !== 'mouse') return
    if (!matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
    const next = clampPos(e.clientX, e.clientY)
    targetPos.current = next
    if (!activeRef.current) {
      currentPos.current = { ...next }
      if (floatRef.current) {
        floatRef.current.style.transform = `translate3d(${next.x.toFixed(1)}px, ${next.y.toFixed(1)}px, 0)`
      }
    }
    activeRef.current = true
    setHovered(p)
    if (!rafRef.current) rafRef.current = requestAnimationFrame(runFloat)
  }

  const onRowMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!activeRef.current || view === 'grid' || e.pointerType !== 'mouse') return
    targetPos.current = clampPos(e.clientX, e.clientY)
    if (!rafRef.current) rafRef.current = requestAnimationFrame(runFloat)
  }

  const onListLeave = () => {
    activeRef.current = false
    setHovered(null)
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }

  useEffect(() => {
    onListLeave()
  }, [view, type])

  useEffect(() => {
    const clear = () => onListLeave()
    window.addEventListener('blur', clear)
    return () => {
      clear()
      window.removeEventListener('blur', clear)
    }
  }, [])
  function choose(t: string, v: string) {
    const query = new URLSearchParams()
    if (t !== 'All') query.set('type', slugify(t))
    query.set('view', v)
    setParams(query, { preventScrollReset: true })
  }
  return (
    <div className="wrap inner archive">
      <div className="lead">
        <h1>
          Work<sup>({two(shown.length)})</sup>
        </h1>
        <div>
          <p>
            Explore my Figma concepts and frontend builds, from comparing watch finishes to choosing a training plan.
          </p>
          <Link className="uline" to="/contact">
            Talk about your project
          </Link>
        </div>
      </div>
      <div className="filters flex">
        <div role="group" aria-label="Filter by type">
          <span className="mono filter-title">Type</span>
          {types.map((t) => (
            <button key={t} onClick={() => choose(t, view)} aria-pressed={t === type}>
              {t}{' '}
              <span>
                {t === 'All' ? projects.length : projects.filter((p) => p.type === t).length}
              </span>
            </button>
          ))}
        </div>
        <div className="toggle" role="group" aria-label="Layout">
          {['Grid', 'Index'].map((v) => (
            <button
              key={v}
              onClick={() => choose(type, v.toLowerCase())}
              aria-pressed={view === v.toLowerCase()}
            >
              <i />
              {v}
            </button>
          ))}
        </div>
      </div>
      <span role="status" className="sr">
        {shown.length} {shown.length === 1 ? 'project' : 'projects'} in {view} view
      </span>
      <div className={view} onPointerLeave={onListLeave}>
        {view === 'index' && (
          <div className="tablehead mono">
            {['Project', 'Sector', 'Summary', 'Tools', 'Year'].map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
        )}
        {shown.map((p) => (
          <Link
            key={p.slug}
            to={'/works/' + p.slug}
            state={{ search }}
            onClick={() => {
              try {
                sessionStorage.setItem('archive' + search, String(window.scrollY))
              } catch { }
            }}
            onPointerEnter={(e) => onRowEnter(e, p)}
            onPointerMove={onRowMove}
            aria-label={view === 'grid' ? p.name + ' · ' + p.title : undefined}
            className={view === 'grid' ? 'caseLink' : 'row'}
          >
            {view === 'grid' ? (
              <>
                <Mockup p={p} />
                <div className="flex">
                  <h2>{p.name}</h2>
                  <Arrow tilt />
                </div>
                <p>{p.title}</p>
              </>
            ) : (
              <>
                <h2>{p.name}</h2>
                <span>{p.sector}</span>
                <span className="summary">{p.summary}</span>
                <span>{p.tags.join(' · ')}</span>
                <span className="mono">{p.date.slice(-4)}</span>
                <Arrow tilt />
              </>
            )}
          </Link>
        ))}
      </div>
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={floatRef}
            className={'rowPreviewFloat' + (hovered ? ' is-open' : '')}
            aria-hidden="true"
          >
            {hovered && <Mockup p={hovered} />}
          </div>,
          document.body,
        )}
    </div>
  )
}

function Lightbox({ frames, start, close }: { frames: Frame[]; start: number; close: () => void }) {
  const ref = useDialog(),
    [index, set] = useState(start),
    [zoom, toggle] = useState(false),
    pane = useRef<HTMLDivElement>(null)
  const frame = frames[index]
  const move = (delta: number) => {
    toggle(false)
    set((i) => (i + delta + frames.length) % frames.length)
    pane.current?.scrollTo(0, 0)
  }
  return (
    <dialog
      aria-label="Project gallery"
      ref={ref}
      className="viewer dark"
      onCancel={close}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}
    >
      <div className="flex">
        <span aria-live="polite">
          {index + 1} / {frames.length}
        </span>
        {frames.length > 1 && (
          <>
            <button onClick={() => move(-1)}>Previous</button>
            <button onClick={() => move(1)}>Next</button>
          </>
        )}
        <button onClick={() => { toggle(!zoom); pane.current?.scrollTo(0, 0) }}>{zoom ? 'Fit' : 'Zoom'}</button>
        <button onClick={close}>Close ×</button>
      </div>
      <div className={'read ' + (frame.tall ? 'tall ' : '') + (zoom ? 'zoom' : '')} ref={pane}>
        <img src={asset(frame.src)} alt={frame.alt} onClick={() => toggle(!zoom)} />
      </div>
      <p>{frame.caption}</p>
    </dialog>
  )
}
function Gallery({ p }: { p: Project }) {
  const [start, set] = useState<number | null>(null)
  return (
    <section className="section">
      <Heading title="Final screens" />
      <div className="gallery">
        {p.gallery.map((frame, i) => (
          <button key={frame.src} aria-label={frame.caption} onClick={() => set(i)}>
            {!frame.tall && <img loading="lazy" src={asset(frame.src)} alt={frame.alt} />}
            {frame.tall ? 'Read full presentation' : frame.caption}
            <Arrow tilt />
          </button>
        ))}
      </div>
      {start !== null && <Lightbox frames={p.gallery} start={start} close={() => set(null)} />}
    </section>
  )
}
function Sources({ p, top = false }: { p: Project; top?: boolean }) {
  if (p.liveUrl || p.repoUrl)
    return (
      <div className="actions">
        {p.liveUrl && (
          <Out style="pill" href={p.liveUrl}>
            View live site
          </Out>
        )}
        {p.repoUrl && <Out href={p.repoUrl}>View on GitHub</Out>}
      </div>
    )
  if (!p.designUrl) return null
  return (
    <>
      <div className="actions">
        <Out style="pill" href={p.designUrl}>
          Open in Figma
        </Out>
        {p.demoUrl && <Out href={asset(p.demoUrl)}>Try demo</Out>}
        {p.prototypeUrl && <Out href={p.prototypeUrl}>Desktop prototype</Out>}
        {p.mobilePrototypeUrl && <Out href={p.mobilePrototypeUrl}>Mobile prototype</Out>}
        {!top && (
          <>
            {p.desktopDesignUrl && p.desktopDesignUrl !== p.designUrl && (
              <Out href={p.desktopDesignUrl}>{p.slug === 'orvane' ? 'Case study in Figma' : 'Desktop design'}</Out>
            )}
            {!p.presentation?.desktopOnly && p.mobileDesignUrl && <Out href={p.mobileDesignUrl}>Mobile design</Out>}

          </>
        )}
      </div>
      <p className="note">Figma may require sign-in or file permission.</p>
    </>
  )
}
export function Study() {
  const { slug } = useParams(),
    { state } = useLocation()
  const p = projects.find((item) => item.slug === slug)
  const group = projects
  const index = group.findIndex((item) => item.slug === slug)
  const next = group[(index + 1) % group.length]
  const back = '/works' + (state?.search || '')
  const [view, setView] = useState<number | null>(null)
  if (!p) return <Missing />
  const panels = p.presentation
  const desktopOnly = panels?.desktopOnly
  return (
    <div className={'wrap inner study' + (p.repoUrl ? ' codeStudy' : '')}>
      <div className="flex">
        <Link className="uline" to={back} state={{ restore: state?.search !== undefined }}>
          All work
        </Link>
        <span className="mono">
          {two(index + 1)} / {two(group.length)}
        </span>
      </div>
      <div className="lead">
        <div>
          <h1>{p.name}</h1>
          <h2>{p.title}</h2>
        </div>
        <div className="mono">
          {p.role}
          <br />
          {p.sector} · {p.category}
          <br />
          {p.tags.join(' · ')}
          <br />
          {p.date} · {p.repoUrl ? 'Frontend build' : 'Concept'}
        </div>
      </div>
      <div className={panels ? 'leadart panelCover' : 'leadart'}>
        {panels ? <Art p={p} /> : <Mockup p={p} />}
      </div>
      <div className="case-actions">
        <Sources p={p} top />
        {panels && (
          <Link to="#presentation" className="uline">
            View all {count(p.gallery.length).toLowerCase()} panels
          </Link>
        )}
      </div>
      {!panels && p.slug !== 'rove' && <p className="note">{p.name} · Illustrative mockup of the mobile and desktop layouts</p>}
      <div className="columns">
        {[
          ['The problem', p.problem],
          ['The task', p.task],
          ['My approach', p.approach],
        ].map(([label, text]) => (
          <div key={label}>
            <h3>{label}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <section className="section">
        <Heading title={p.repoUrl ? 'How I built it' : 'Design decisions'} />
        {p.decisions.map(([label, text, items, caption], i) => {
          const frameIndex = panels ? panels.decisionPanels[i] - 1 : i
          return <article className="decision" key={i}>
            <div data-rise>
              <span className="mono">
                {two(i + 1)} / {two(p.decisions.length)}
              </span>
              <h3>{label}</h3>
              <p>{text}</p>
            </div>
            <figure>
              {p.gallery[frameIndex] && !p.gallery[frameIndex].tall ? (
                <button
                  type="button"
                  aria-label={'Enlarge ' + p.gallery[frameIndex].alt}
                  onClick={() => setView(frameIndex)}
                >
                  {p.gallery.slice(frameIndex, frameIndex + (p.slug === 'rove' && i === 2 ? 2 : 1)).map((frame) => (
                    <img key={frame.src} src={asset(frame.src)} loading="lazy" alt={frame.alt} />
                  ))}
                </button>
              ) : (
                <div className={'diagram ' + p.theme}>
                  {index === 1 && i === 1 && <Wave />}
                  {Array.isArray(items) &&
                    items.map((item, j) => (
                      <span key={j}>
                        <b>{two(j + 1)}</b>
                        {item}
                      </span>
                    ))}
                </div>
              )}
              <figcaption>{caption}</figcaption>
            </figure>
          </article>
        })}
      </section>
      <section className="section">
        <Heading title={desktopOnly ? 'Two ways to plan a visit' : 'Across screen sizes'} />
        {p.slug === 'rove' && p.gallery.length >= 6 && (
          <div className="sideBySide">
            {p.gallery.slice(4, 6).map((f, i) => (
              <button onClick={() => setView(i + 4)} key={i}>
                <img loading="lazy" src={asset(f.src)} alt={f.alt} />
              </button>
            ))}
          </div>
        )}
        <div className="compare">
          {p.comparison.map((text, i) => (
            <div key={text}>
              <span className="mono">{desktopOnly ? (i ? 'Plan ahead' : 'Explore') : (i ? 'Mobile' : 'Desktop')}</span>
              <h3>{text}</h3>
            </div>
          ))}
        </div>
      </section>
      {panels ? (
        <section className="section story" id="presentation">
          <Heading title="The full case study">
            <p>{p.repoUrl ? 'See the working site at desktop and phone widths.' : desktopOnly ? 'From the design brief to the full desktop page.' : 'From the design brief to the mobile layout.'} Select a panel to zoom in.</p>
            <button className="uline" onClick={() => setView(panels.landingPanel - 1)}>Open the full landing page</button>
          </Heading>
          <div className="panels">
            {p.gallery.map((f, i) => (
              <button key={f.src} onClick={() => setView(i)} aria-label={'Enlarge panel ' + (i + 1) + ' — ' + f.caption}>
                <img width={f.width} height={f.height} loading="lazy" src={asset(f.src)} alt={f.alt} />
              </button>
            ))}
          </div>
        </section>
      ) : !!p.gallery.length && <Gallery p={p} />}
      {view !== null && <Lightbox frames={p.gallery} start={view} close={() => setView(null)} />}
      <section className="section takeaways">
        <div className="columns">
          <div>
            <h3>What it demonstrates</h3>
            <p>{p.outcome}</p>
          </div>
          <div>
            <h3>What I’d test next</h3>
            <p>{p.future}</p>
          </div>
          <div>
            <h3>Project files</h3>
            <Sources p={p} />
          </div>
        </div>
      </section>
      <div className="section">
        <Link className="uline" to={back} state={{ restore: state?.search !== undefined }}>
          All work
        </Link>
        <Link className="next caseLink" to={'/works/' + next.slug} state={state}>
          <div>
            <span className="mono">Next project</span>
            <h2>
              {next.name}
              <Arrow tilt />
            </h2>
          </div>
          <Mockup p={next} />
        </Link>
      </div>
    </div>
  )
}
