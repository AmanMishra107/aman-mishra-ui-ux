import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import createGlobe, { type Globe } from 'cobe'
import { testimonials, type Testimonial } from './data'

const DEG = Math.PI / 180

const HOME_BASE: [number, number] = [19.076, 72.8777]
const DUBLIN_COORDS: [number, number] = [53.3498, -6.2603]

// Deduplicated unique city locations from testimonials so every pin sits accurately on the globe.
const UNIQUE_CITIES = Array.from(
  new Map(testimonials.map((t) => [t.city, { city: t.city, coords: [t.lat, t.lon] as [number, number] }])).values(),
)

// Convert geographic [lat, lon] to cobe v2 camera angles [phi, theta] so the city faces forward.
function locationToAngles(lat: number, lon: number): [number, number] {
  return [Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2), (lat * Math.PI) / 180]
}

function CobeGlobe({
  active,
  scrollZoomRef,
}: {
  active: Testimonial
  scrollZoomRef: MutableRefObject<number>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [initialPhi, initialTheta] = locationToAngles(active.lat, active.lon)
  const stateRef = useRef({
    phi: initialPhi,
    theta: Math.max(-0.55, Math.min(0.62, initialTheta * 0.65)),
    targetPhi: initialPhi,
    targetTheta: Math.max(-0.55, Math.min(0.62, initialTheta * 0.65)),
    dragging: false,
    lastX: 0,
    lastY: 0,
    velPhi: 0,
    focusing: true,
    arcPhase: 0,
    scale: scrollZoomRef.current,
  })
  const activeRef = useRef(active)

  useEffect(() => {
    activeRef.current = active
    const [tPhi, tTheta] = locationToAngles(active.lat, active.lon)
    const s = stateRef.current
    s.targetPhi = tPhi
    s.targetTheta = Math.max(-0.5, Math.min(0.62, tTheta * 0.65))
    s.focusing = true
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const calcSize = () => {
      const w = container.clientWidth || 300
      const h = container.clientHeight || w
      return Math.max(220, Math.min(640, Math.round(Math.min(w, h) * 0.92)))
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const isPhone = matchMedia('(max-width: 640px)').matches
    let size = calcSize()
    let globe: Globe | null = null
    let raf = 0
    let visible = true

    const buildMarkers = (cur: Testimonial) =>
      UNIQUE_CITIES.map(({ city, coords }) => {
        const isCurrent = cur.city === city
        return {
          location: coords,
          size: isCurrent ? 0.12 : 0.052,
          color: (isCurrent ? [1, 0.34, 0.12] : [1, 0.72, 0.62]) as [number, number, number],
        }
      })

    const mount = () => {
      size = calcSize()
      canvas.style.width = size + 'px'
      canvas.style.height = size + 'px'
      if (globe) {
        globe.destroy()
        globe = null
      }
      try {
        globe = createGlobe(canvas, {
          devicePixelRatio: dpr,
          width: size * dpr,
          height: size * dpr,
          phi: stateRef.current.phi,
          theta: stateRef.current.theta,
          dark: 1,
          diffuse: 1.55,
          mapSamples: isPhone ? 12000 : 18000,
          mapBrightness: 7.2,
          mapBaseBrightness: 0.08,
          baseColor: [0.16, 0.16, 0.17],
          markerColor: [1, 0.31, 0.12],
          glowColor: [0.34, 0.31, 0.29],
          arcColor: [1, 0.36, 0.14],
          arcWidth: 0.75,
          arcHeight: 0.34,
          markerElevation: 0.035,
          offset: [0, 0],
          scale: scrollZoomRef.current,
          opacity: 0.96,
          markers: buildMarkers(activeRef.current),
          arcs: [
            {
              from: HOME_BASE,
              to: DUBLIN_COORDS,
              color: [1, 0.34, 0.12],
              progress: 1,
            },
          ],
        })
      } catch {
        globe = null
      }
    }

    const renderFrame = () => {
      if (!globe) return
      const s = stateRef.current
      const cur = activeRef.current

      // Smoothly interpolate zoom scale from scroll (read straight from ref — zero React re-renders)
      s.scale += (scrollZoomRef.current - s.scale) * 0.12

      if (!s.dragging) {
        if (s.focusing) {
          let dPhi = ((s.targetPhi - s.phi + Math.PI * 3) % (Math.PI * 2)) - Math.PI
          const dTheta = s.targetTheta - s.theta
          s.phi += dPhi * 0.075
          s.theta += dTheta * 0.075
          if (Math.abs(dPhi) < 0.008 && Math.abs(dTheta) < 0.008) s.focusing = false
        } else if (!reduce.matches) {
          s.phi += 0.0032 + s.velPhi
          s.velPhi *= 0.93
        }
      }

      if (!reduce.matches) {
        s.arcPhase = (s.arcPhase + 0.009) % 1
      }

      // Smooth looping glowing signal arcing from Mumbai/Navi Mumbai to the active global city.
      const tail = Math.max(0, s.arcPhase - 0.38)
      const head = Math.min(1, s.arcPhase + 0.12)
      const isIndia = cur.country === 'IN'
      const arcFrom = HOME_BASE
      const arcTo: [number, number] = isIndia ? DUBLIN_COORDS : [cur.lat, cur.lon]

      globe.update({
        phi: s.phi,
        theta: s.theta,
        scale: s.scale,
        markers: buildMarkers(cur),
        arcs: [
          {
            from: arcFrom,
            to: arcTo,
            color: [0.45, 0.18, 0.1],
            progress: 1,
          },
          {
            from: arcFrom,
            to: arcTo,
            color: [1, 0.42, 0.16],
            progress: [tail, head],
          },
        ],
      })
    }

    const loop = () => {
      renderFrame()
      if (visible && !reduce.matches) raf = requestAnimationFrame(loop)
      else raf = 0
    }

    const onDown = (e: PointerEvent) => {
      // Let touch vertical scrolling pass straight through on mobile/tablet.
      if (e.pointerType === 'touch' && matchMedia('(max-width: 1023px)').matches) return
      const s = stateRef.current
      s.dragging = true
      s.focusing = false
      s.lastX = e.clientX
      s.lastY = e.clientY
      canvas.setPointerCapture(e.pointerId)
    }

    const onMove = (e: PointerEvent) => {
      const s = stateRef.current
      if (!s.dragging) return
      const dx = e.clientX - s.lastX
      const dy = e.clientY - s.lastY
      s.lastX = e.clientX
      s.lastY = e.clientY
      s.phi += dx * 0.0075
      s.velPhi = dx * 0.0014
      s.theta = Math.max(-0.85, Math.min(0.95, s.theta + dy * 0.0055))
      if (reduce.matches) renderFrame()
    }

    const onUp = (e: PointerEvent) => {
      stateRef.current.dragging = false
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {}
    }

    const ro = new ResizeObserver(() => {
      const next = calcSize()
      if (Math.abs(next - size) > 12) {
        mount()
      }
    })
    ro.observe(container)

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !reduce.matches && !raf) raf = requestAnimationFrame(loop)
        if (!visible && raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { threshold: 0 },
    )
    io.observe(container)

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    mount()
    if (!reduce.matches) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      if (globe) globe.destroy()
    }
  }, [])

  // Keep DEG referenced cleanly if needed for future projections
  void DEG

  return (
    <div ref={containerRef} className="kw-globe-card dark">
      <div className="kw-globe-badge mono">
        <i aria-hidden="true" />
        <span>{active.city}, {active.country}</span>
      </div>
      <div className="kw-globe-stage">
        <canvas
          ref={canvasRef}
          className="kw-globe-canvas"
          aria-label={`Interactive 3D globe focused on ${active.city}, ${active.country}`}
        />
      </div>
      <div className="kw-globe-meta mono">
        <span>{active.coords}</span>
        <span className="kw-drag" aria-hidden="true">⟷ Drag</span>
      </div>
    </div>
  )
}

export function KindWords() {
  const sectionRef = useRef<HTMLElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const activeIndexRef = useRef(0)
  const [hoveringList, setHoveringList] = useState(false)
  const [inView, setInView] = useState(false)
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? matchMedia('(max-width: 1023px)').matches : false,
  )
  const scrollZoomRef = useRef(1)
  const trackOffsetRef = useRef(0)
  const cardMetricsRef = useRef<{ mids: number[]; indices: number[]; half: number; viewSpan: number }>({
    mids: [],
    indices: [],
    half: 0,
    viewSpan: 0,
  })
  const scrollCheckRafRef = useRef(0)

  useEffect(() => {
    const mq = matchMedia('(max-width: 1023px)')
    const sync = () => setIsCompact(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    activeIndexRef.current = activeIndex
  }, [activeIndex])

  // Track visibility once so neither scroll-zoom nor auto-scroll runs while offscreen.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '200px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Gentle scroll-synced zoom in/out on the 3D globe (writes to ref only — zero React re-renders on scroll).
  useEffect(() => {
    const el = sectionRef.current
    if (!el || !inView) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return
    let raf = 0
    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const progress = (innerHeight - rect.top) / (innerHeight + rect.height)
      const clamped = Math.max(0, Math.min(1, progress))
      scrollZoomRef.current = 0.92 + Math.sin(clamped * Math.PI) * 0.16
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
  }, [inView])

  // Cache card positions once per resize so marquee motion never triggers forced layout reads.
  useEffect(() => {
    const el = scrollerRef.current
    const track = trackRef.current
    if (!el || !track) return
    const measure = () => {
      const cards = Array.from(track.querySelectorAll<HTMLElement>('.kw-card'))
      const mids: number[] = []
      const indices: number[] = []
      cards.forEach((card) => {
        mids.push(
          isCompact
            ? card.offsetLeft + card.offsetWidth / 2
            : card.offsetTop + card.offsetHeight / 2,
        )
        indices.push(Number(card.dataset.index || 0))
      })
      // Exact seamless loop distance: distance between first card and its duplicate at index testimonials.length.
      let half = isCompact ? track.scrollWidth / 2 : track.scrollHeight / 2
      if (cards.length > testimonials.length) {
        half = isCompact
          ? cards[testimonials.length].offsetLeft - cards[0].offsetLeft
          : cards[testimonials.length].offsetTop - cards[0].offsetTop
      }
      cardMetricsRef.current = {
        mids,
        indices,
        half,
        viewSpan: isCompact ? el.clientWidth : el.clientHeight,
      }
      // On initial mobile/tablet load, start cleanly centered on card #2 so both sides peek immediately.
      if (isCompact && trackOffsetRef.current === 0 && cards.length > 1) {
        const secondCenter = cards[1].offsetLeft + cards[1].offsetWidth / 2
        const startPos = Math.max(0, secondCenter - el.clientWidth / 2)
        trackOffsetRef.current = half > 0 ? startPos % half : startPos
      }
      // Keep offset cleanly wrapped on orientation/resize changes.
      if (half > 0 && trackOffsetRef.current >= half) {
        trackOffsetRef.current = trackOffsetRef.current % half
      }
      track.style.transform = isCompact
        ? `translate3d(${(-trackOffsetRef.current).toFixed(2)}px, 0, 0)`
        : `translate3d(0, ${(-trackOffsetRef.current).toFixed(2)}px, 0)`
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    ro.observe(track)
    return () => ro.disconnect()
  }, [isCompact])

  // Pure GPU auto-scroll marquee: vertical on laptop/desktop, horizontal centered carousel on mobile/tablet.
  // Vertical page scrolling always passes straight through without getting trapped.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    if (!inView || (!isCompact && hoveringList) || reduce.matches) return
    let raf = 0
    let last = performance.now()
    const speed = isCompact ? 0.042 : 0.036
    const step = (now: number) => {
      const dt = Math.min(40, Math.max(1, now - last))
      last = now
      const { mids, indices, half, viewSpan } = cardMetricsRef.current
      let pos = trackOffsetRef.current + dt * speed
      if (half > 0 && pos >= half) pos -= half
      trackOffsetRef.current = pos
      track.style.transform = isCompact
        ? `translate3d(${(-pos).toFixed(2)}px, 0, 0)`
        : `translate3d(0, ${(-pos).toFixed(2)}px, 0)`

      // Sync active card & 3D globe pin as cards glide through the focus spot.
      const center = pos + viewSpan * (isCompact ? 0.5 : 0.44)
      let best = activeIndexRef.current
      let bestDist = Infinity
      for (let i = 0; i < mids.length; i++) {
        const dist = Math.abs(mids[i] - center)
        if (dist < bestDist) {
          bestDist = dist
          best = indices[i]
        }
      }
      if (best !== activeIndexRef.current) {
        activeIndexRef.current = best
        setActiveIndex(best)
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, isCompact, hoveringList])

  useEffect(() => {
    return () => {
      if (scrollCheckRafRef.current) cancelAnimationFrame(scrollCheckRafRef.current)
    }
  }, [])

  const active = testimonials[activeIndex] ?? testimonials[0]
  const loopItems = [...testimonials, ...testimonials]

  return (
    <section ref={sectionRef} id="testimonials" className="section kind-words">
      <div className="kw-head">
        <h2>
          Kind words
          <span className="kw-star" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1l2.1 6.7L20.8 5l-3.6 6L23 12l-5.8 1 3.6 6-6.7-2.7L12 23l-2.1-6.7L3.2 19l3.6-6L1 12l5.8-1-3.6-6 6.7 2.7z" />
            </svg>
          </span>
        </h2>
      </div>

      <div className="kw-grid">
        <CobeGlobe active={active} scrollZoomRef={scrollZoomRef} />

        <div
          className="kw-feed-wrap"
          onMouseEnter={() => setHoveringList(true)}
          onMouseLeave={() => setHoveringList(false)}
        >
          <div
            ref={scrollerRef}
            className="kw-feed"
            aria-label="Client and collaborator testimonials"
          >
            <div ref={trackRef} className="kw-feed-track">
            {loopItems.map((t, i) => {
              const idx = i % testimonials.length
              const isDup = i >= testimonials.length
              const isActive = idx === activeIndex
              return (
                <article
                  key={`${t.name}-${i}`}
                  data-index={idx}
                  className={'kw-card' + (isActive ? ' active' : '') + (isDup ? ' is-dup' : '')}
                  onMouseEnter={() => { if (!isCompact) setActiveIndex(idx) }}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="kw-q" aria-hidden="true">“</span>
                  <div className="kw-card-body">
                    <p>{t.quote}</p>
                    <div className="kw-card-meta">
                      <div className="kw-person">
                        <span className="kw-avatar" aria-hidden="true">{t.initials}</span>
                        <div>
                          <b>{t.name}</b>
                          <small>{t.role}</small>
                        </div>
                      </div>
                      <span className="kw-loc">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                          <path d="M12 21s7-6.1 7-11.5a7 7 0 0 0-14 0C5 14.9 12 21 12 21Z" />
                          <circle cx="12" cy="9.5" r="2.2" />
                        </svg>
                        {t.city}, {t.country}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
