import { useEffect, useRef } from 'react'

/* Opening curtain preloader (2s). Locks scroll on desktop & mobile until complete. */
export function Opening() {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = panel.current!
    const label = el.querySelector('b')!
    const progress = el.querySelector('output')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    const body = document.body
    let raf = 0
    let done = false
    let safety = 0

    const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])
    const blockEvent = (e: Event) => {
      e.preventDefault()
    }
    const blockKey = (e: KeyboardEvent) => {
      if (scrollKeys.has(e.key)) e.preventDefault()
    }

    const unlock = () => {
      root.classList.remove('is-loading')
      body.classList.remove('is-loading')
      window.removeEventListener('wheel', blockEvent)
      window.removeEventListener('touchmove', blockEvent)
      window.removeEventListener('keydown', blockKey)
    }

    const finish = () => {
      if (done) return
      done = true
      cancelAnimationFrame(raf)
      clearTimeout(safety)
      unlock()
      el.hidden = true
    }

    if (reduced.matches) { finish(); return }

    // Ensure page starts cleanly at top and stays locked until loader completes.
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    root.classList.add('is-loading')
    body.classList.add('is-loading')
    window.addEventListener('wheel', blockEvent, { passive: false })
    window.addEventListener('touchmove', blockEvent, { passive: false })
    window.addEventListener('keydown', blockKey, { passive: false })

    const start = performance.now()
    const tick = (t: number) => {
      const pct = Math.max(0, Math.min(1, (t - start) / 1480))
      const word = pct < .45 ? 'DESIGN' : pct < .82 ? 'BUILD' : 'READY'
      label.textContent = word
      progress.textContent = String(Math.round(pct * 100)).padStart(3, '0')
      el.style.setProperty('--amount', String(pct))
      if (pct < 1 && !done) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    // Failsafe guarantee so scrolling always unlocks right after the 2s curtain lift.
    safety = window.setTimeout(finish, 2150)

    return () => {
      done = true
      cancelAnimationFrame(raf)
      clearTimeout(safety)
      unlock()
    }
  }, [])
  return <div ref={panel} className="opening" aria-hidden="true" onAnimationEnd={e => {
    if (e.target === e.currentTarget) {
      document.documentElement.classList.remove('is-loading')
      document.body.classList.remove('is-loading')
      e.currentTarget.hidden = true
    }
  }}>
    <div className="flex mono"><b>DESIGN</b><output>000</output></div>
    <div className="opening-name">{[...'Aman'].map((ch, i) => <span key={i}>{ch}</span>)}</div>
  </div>
}

export function Kite() {
  return <svg className="kite" viewBox="0 0 210 320" aria-hidden="true" fill="none">
    <path d="M58 43Q114 201 210 289" stroke="#d57a42" strokeWidth=".65" />
    <g transform="translate(25 5)">
      <path d="M33 0 66 34 33 76 0 34Z" fill="#ff721a"/>
      <path d="M33 0 33 76 0 34Z" fill="#f63e17"/>
      <path d="M33 76 32 94 40 88 51 90Z" fill="#ef9b10"/>
      <circle cx="33" cy="39" r="10" fill="#ffd453"/><circle cx="33" cy="39" r="3.25" fill="#f34414"/>
      <path d="M33 0V76M0 34Q31 15 66 34" stroke="#632b15" />
    </g>
  </svg>
}

export function Thread() {
  const line = ['M16 16',...Array.from({length:14},()=> 'v7 h7').concat(Array.from({length:14},()=> 'h7 v-7'))].join(' ')
  return <svg className="thread" viewBox="0 0 232 232" aria-hidden="true">
    {Array.from({length:14},(_,i)=><path key={i} d={line} transform={'translate(0 ' + (i * 10 - 12) + ')'} />)}
  </svg>
}

export function WireframePattern() {
  return <svg className="wirePattern" viewBox="0 0 240 164" fill="none" aria-hidden="true">
    {/* Subtle Figma canvas dot grid */}
    <g fill="currentColor" opacity=".13">
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 9 }, (_, c) => (
          <circle key={`${r}-${c}`} cx={12 + c * 27} cy={12 + r * 28} r="1.2" />
        )),
      )}
    </g>

    {/* Top tiny Figma frame label skeleton above desktop frame */}
    <rect x="12" y="8" width="28" height="4" rx="2" fill="var(--orange)" opacity=".55" />

    {/* Complete desktop wireframe frame */}
    <g className="wf-desktop">
      <rect className="wf-frame" pathLength="100" x="12" y="18" width="150" height="128" rx="7" fill="white" />
      {/* Corner resize handles aligned precisely on the frame corners */}
      <rect className="wf-handle" x="9" y="15" width="6" height="6" rx="1" />
      <rect className="wf-handle" x="159" y="15" width="6" height="6" rx="1" />
      <rect className="wf-handle" x="9" y="143" width="6" height="6" rx="1" />
      <rect className="wf-handle" x="159" y="143" width="6" height="6" rx="1" />

      {/* Header bar inside desktop frame */}
      <line className="wf-divider" x1="12" y1="36" x2="162" y2="36" />
      <circle cx="23" cy="27" r="2.3" fill="currentColor" opacity=".48" />
      <circle cx="31" cy="27" r="2.3" fill="currentColor" opacity=".28" />
      <circle cx="39" cy="27" r="2.3" fill="currentColor" opacity=".18" />
      <path className="wf-line" d="M116 27h14M136 27h14" />

      {/* Hero split: left copy + CTA, right image placeholder */}
      <path className="wf-line-bold" d="M24 51h52" />
      <path className="wf-line" d="M24 61h42M24 69h32" />
      <rect className="wf-pill" pathLength="100" x="24" y="79" width="34" height="12" rx="6" />
      <circle cx="34" cy="85" r="2" fill="var(--orange)" />
      <path className="wf-line-sm" d="M40 85h12" />

      <rect className="wf-box" pathLength="100" x="88" y="47" width="62" height="44" rx="4" />
      <path className="wf-cross" d="M90 49l58 40M148 49l-58 40" />

      {/* Three evenly spaced card columns (fully visible, zero overlap) */}
      {[0, 1, 2].map((i) => {
        const x = 24 + i * 44
        return (
          <g key={i} className={`wf-col wf-col-${i}`}>
            <rect className="wf-card" pathLength="100" x={x} y="103" width="38" height="31" rx="4" />
            <rect className="wf-thumb" x={x + 6} y="109" width="26" height="10" rx="2" fill="currentColor" opacity=".09" />
            <path className="wf-line-sm" d={`M${x + 6} 125h18`} />
          </g>
        )
      })}
    </g>

    {/* Clean separate mobile wireframe frame with zero overlap */}
    <g className="wf-mobile-group">
      <rect x="184" y="24" width="18" height="4" rx="2" fill="currentColor" opacity=".32" />
      <rect className="wf-frame wf-frame-mobile" pathLength="100" x="184" y="34" width="44" height="96" rx="8" fill="white" />
      {/* Tiny phone status speaker bar */}
      <path className="wf-line-sm" d="M200 41h12" />
      {/* Mobile hero image placeholder */}
      <rect className="wf-box wf-mobile-hero" pathLength="100" x="191" y="48" width="30" height="24" rx="3" />
      <path className="wf-cross" d="M192 49l28 22M220 49l-28 22" />
      {/* Mobile copy lines */}
      <path className="wf-line-bold" d="M191 81h24" />
      <path className="wf-line-sm" d="M191 89h28M191 96h19" />
      {/* Mobile CTA button */}
      <rect className="wf-pill wf-mobile-cta" pathLength="100" x="191" y="106" width="30" height="12" rx="6" />
      <circle className="wf-cta-dot" cx="206" cy="112" r="2.2" fill="var(--orange)" />
    </g>

    {/* Crisp Figma flow connector linking desktop frame to mobile frame */}
    <path id="wf-flow-path" className="wf-flow" d="M162 85C172 85 172 72 182 72" />
    <circle className="wf-anchor" cx="162" cy="85" r="3.2" fill="var(--orange)" />
    <path className="wf-arrow" d="M178.5 68.5L183 72l-4.5 3.5" />
    {/* Live glowing signal packet travelling along the Figma noodle */}
    <circle className="wf-packet" r="2.8" fill="var(--orange)">
      <animateMotion dur="2.8s" repeatCount="indefinite" path="M162 85C172 85 172 72 182 72" />
    </circle>
    {/* Subtle travelling orange wireframe cursor dot clicking desktop CTA -> mobile CTA */}
    <circle className="wf-ping" cx="34" cy="85" r="4.5" fill="none" stroke="var(--orange)" strokeWidth="1.2" />
    <circle className="wf-ping wf-ping-mobile" cx="206" cy="112" r="4.5" fill="none" stroke="var(--orange)" strokeWidth="1.2" />
  </svg>
}

export function Weave() {
  return <svg className="weave" viewBox="0 0 234 168" aria-hidden="true">
    {Array.from({length:5},(_,j)=>Array.from({length:7},(_,i)=>{
      const x=i*32+21, y=j*32+20
      return <g key={i} transform={'translate('+x+' '+y+')'}>
        <circle r="3.2" fill="currentColor" opacity=".54" />
        <ellipse rx="11" ry="23" transform={'rotate('+((i+j)%2?45:-45)+')'} />
      </g>
    }))}
  </svg>
}

/* Live interactive dot-wave terrain mesh tucked along the bottom of the dark résumé card. */
export function ResumePulse() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const host = canvas.parentElement!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let w = 0, h = 0, dpr = 1
    let raf = 0, visible = false
    let mx = -999, my = -999, hover = 0, targetHover = 0
    const cols = 30
    const rows = 11

    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (t: number) => {
      if (!w || !h) return
      ctx.clearRect(0, 0, w, h)
      hover += (targetHover - hover) * 0.08
      const time = t * 0.0014

      for (let r = 0; r < rows; r++) {
        const depth = r / (rows - 1) // 0 = back, 1 = front
        const baseY = h * (0.28 + depth * 0.7)
        const amp = (12 + depth * 22) * (reduce.matches ? 0.6 : 1)

        // Draw subtle wave ribbon thread first
        ctx.beginPath()
        const pts: [number, number, number][] = []
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1)
          const x = u * (w + 18) - 9
          const wave1 = Math.sin(u * 5.2 + time * 1.1 + r * 0.55)
          const wave2 = Math.cos(u * 3.1 - time * 0.72 + r * 0.4) * 0.55
          let y = baseY - (wave1 + wave2) * amp * 0.55

          // Interactive concentric ripple near cursor
          let glow = Math.max(0, (wave1 + 0.35) * 0.5)
          if (hover > 0.01) {
            const dx = x - mx
            const dy = y - my
            const dist = Math.hypot(dx, dy)
            if (dist < 190) {
              const pull = (1 - dist / 190) * hover
              y -= Math.sin(dist * 0.05 - time * 4.5) * 18 * pull + pull * 12
              glow = Math.min(1, glow + pull * 0.95)
            }
          }

          // Fade gracefully on far left so PDF metadata stays crystal-sharp
          const edgeFade = Math.min(1, Math.pow(u, 0.75) * 1.15)
          const energy = Math.min(1, glow * (0.38 + depth * 0.62) * edgeFade)
          pts.push([x, y, energy])
          if (c === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }

        const lineGrad = ctx.createLinearGradient(0, 0, w, 0)
        lineGrad.addColorStop(0, `rgba(255,255,255,${(0.02 + depth * 0.03).toFixed(3)})`)
        lineGrad.addColorStop(0.55, `rgba(255,95,40,${(0.06 + depth * 0.14).toFixed(3)})`)
        lineGrad.addColorStop(1, `rgba(255,77,31,${(0.18 + depth * 0.28).toFixed(3)})`)
        ctx.strokeStyle = lineGrad
        ctx.lineWidth = 0.8 + depth * 0.7
        ctx.stroke()

        // Draw glowing dot nodes on crests
        for (let c = 0; c < pts.length; c++) {
          const [x, y, e] = pts[c]
          const u = c / (cols - 1)
          const alpha = (0.08 + depth * 0.22 + e * 0.72) * Math.min(1, Math.pow(u, 0.65) * 1.2)
          const rad = 1 + depth * 1.1 + e * 1.8
          if (e > 0.34) {
            ctx.fillStyle = `rgba(255, ${Math.round(77 + e * 70)}, ${Math.round(31 + e * 18)}, ${alpha.toFixed(3)})`
          } else {
            ctx.fillStyle = `rgba(255, 250, 245, ${(alpha * 0.55).toFixed(3)})`
          }
          ctx.beginPath()
          ctx.arc(x, y, rad, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    const loop = (t: number) => {
      draw(t)
      if (visible && !reduce.matches) raf = requestAnimationFrame(loop)
      else raf = 0
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mx = e.clientX - rect.left
      my = e.clientY - rect.top
      targetHover = 1
      if (reduce.matches) draw(0)
    }
    const onLeave = () => {
      targetHover = 0
      if (reduce.matches) draw(0)
    }

    const ro = new ResizeObserver(() => {
      fit()
      draw(performance.now())
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !reduce.matches && !raf) raf = requestAnimationFrame(loop)
      if (!visible && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }, { threshold: 0 })
    io.observe(host)

    host.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('pointerleave', onLeave)
    fit()
    draw(0)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return <canvas ref={ref} className="resumePulse" aria-hidden="true" />
}

export function QuoteMesh() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true
    let mx = -999, my = -999, tx = -999, ty = -999, hover = 0, targetHover = 0

    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth || 420
      h = canvas.clientHeight || 460
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (t: number) => {
      if (!w || !h) return
      ctx.clearRect(0, 0, w, h)
      const time = reduce.matches ? 1.4 : t * 0.00085
      hover += (targetHover - hover) * 0.07
      if (tx > -500) {
        mx += (tx - mx) * 0.1
        my += (ty - my) * 0.1
      }

      // Sculptural isometric wireframe mesh confined to the left column middle band
      const cols = 22
      const rows = 14
      const pts: { x: number; y: number; e: number; fade: number }[][] = []

      for (let r = 0; r < rows; r++) {
        const v = r / (rows - 1) // 0 = back, 1 = front
        const row: { x: number; y: number; e: number; fade: number }[] = []
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1) // 0 = left, 1 = right

          // Perspective-skewed diamond mesh plane
          const px = (u - 0.5) * w * 1.12
          const py = (v - 0.5) * h * 0.56
          const baseX = w * 0.46 + px * (0.78 + v * 0.34) + (v - 0.5) * 44
          const baseY = h * 0.54 + py + (u - 0.5) * 38

          // Flowing multi-harmonic cloth/terrain wave
          const wave1 = Math.sin(u * 4.4 - time * 1.5 + v * 2.1) * 0.55
          const wave2 = Math.cos(v * 3.8 + time * 1.15 - u * 1.9) * 0.45
          const ridge = Math.sin((u + v) * 3.6 - time * 1.8) * 0.35
          let e = Math.max(0, Math.min(1, 0.5 + (wave1 + wave2 + ridge) * 0.42))

          // Smooth cursor ripple
          if (hover > 0.01 && mx > -500) {
            const dist = Math.hypot(baseX - mx, baseY - my)
            const pull = Math.exp(-(dist * dist) / (125 * 125)) * hover
            e = Math.min(1, e + pull * 0.65)
          }

          // Edge fade so mesh dissolves organically into the black card
          const edgeU = Math.sin(u * Math.PI)
          const edgeV = Math.sin(v * Math.PI)
          const fade = Math.pow(edgeU * edgeV, 0.55)

          const lift = (e - 0.35) * 46 * (0.7 + v * 0.4)
          row.push({ x: baseX, y: baseY - lift, e, fade })
        }
        pts.push(row)
      }

      // 1) Subtle cross-diagonal mesh chords (gives a true woven 3D mesh texture)
      ctx.lineWidth = 0.7
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const a = pts[r][c]
          const b = pts[r + 1][c + 1]
          const avgE = (a.e + b.e) * 0.5
          const alpha = ((a.fade + b.fade) * 0.5) * (0.04 + avgE * 0.14)
          if (alpha < 0.012) continue
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = avgE > 0.62
            ? `rgba(255, 77, 31, ${alpha.toFixed(3)})`
            : `rgba(255, 250, 245, ${(alpha * 0.65).toFixed(3)})`
          ctx.stroke()
        }
      }

      // 2) Longitudinal mesh lines (columns)
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows - 1; r++) {
          const a = pts[r][c]
          const b = pts[r + 1][c]
          const avgE = (a.e + b.e) * 0.5
          const alpha = ((a.fade + b.fade) * 0.5) * (0.07 + avgE * 0.34)
          if (alpha < 0.015) continue
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = avgE > 0.58
            ? `rgba(255, ${Math.round(77 + avgE * 48)}, 31, ${alpha.toFixed(3)})`
            : `rgba(255, 250, 245, ${(alpha * 0.5).toFixed(3)})`
          ctx.lineWidth = 0.65 + avgE * 0.7
          ctx.stroke()
        }
      }

      // 3) Latitudinal mesh lines (rows) — stronger vermilion ridges
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const a = pts[r][c]
          const b = pts[r][c + 1]
          const avgE = (a.e + b.e) * 0.5
          const alpha = ((a.fade + b.fade) * 0.5) * (0.1 + avgE * 0.46)
          if (alpha < 0.015) continue
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.strokeStyle = avgE > 0.55
            ? `rgba(255, ${Math.round(77 + (avgE - 0.5) * 90)}, 31, ${alpha.toFixed(3)})`
            : `rgba(255, 250, 245, ${(alpha * 0.55).toFixed(3)})`
          ctx.lineWidth = 0.75 + avgE * 0.9
          ctx.stroke()
        }
      }

      // 4) Fine glowing vertices only on elevated mesh intersections
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = pts[r][c]
          if (p.e < 0.58 || p.fade < 0.18) continue
          const alpha = p.fade * Math.min(1, (p.e - 0.54) * 2.1)
          const rad = 1.1 + (p.e - 0.55) * 2.8
          ctx.beginPath()
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2)
          ctx.fillStyle = p.e > 0.74
            ? `rgba(255, 118, 60, ${alpha.toFixed(3)})`
            : `rgba(255, 77, 31, ${(alpha * 0.85).toFixed(3)})`
          ctx.fill()
        }
      }
    }

    const loop = (t: number) => {
      draw(t)
      if (visible && !reduce.matches) raf = requestAnimationFrame(loop)
      else raf = 0
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      if (mx < -500) { mx = tx; my = ty }
      targetHover = 1
      if (reduce.matches) draw(0)
    }
    const onLeave = () => {
      targetHover = 0
    }

    const ro = new ResizeObserver(() => {
      fit()
      draw(performance.now())
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !reduce.matches && !raf) raf = requestAnimationFrame(loop)
      if (!visible && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }, { threshold: 0 })
    io.observe(host)

    host.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('pointerleave', onLeave)
    fit()
    draw(0)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return <canvas ref={ref} className="quoteMesh" aria-hidden="true" />
}
