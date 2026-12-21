import { useEffect, useRef } from 'react'

/* This layer follows the letter animation. It never delays navigation or scrolling. */
export function Opening() {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = panel.current!
    const label = el.querySelector('b')!
    const progress = el.querySelector('output')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    const finish = () => {
      cancelAnimationFrame(raf)
      el.hidden = true
    }
    if (reduced.matches || scrollY) { finish(); return }
    const start = performance.now()
    const tick = (t:number) => {
      const pct = Math.max(0, Math.min(1,(t-start)/680))
      const word = pct < .48 ? 'DESIGN' : pct < .8 ? 'BUILD' : 'READY'
      label.textContent = word
      progress.textContent = String(Math.round(pct * 100)).padStart(3,'0')
      el.style.setProperty('--amount', String(pct))
      if (pct < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const events = ['scroll','keydown','pointerdown']
    events.forEach(name=>window.addEventListener(name,finish,{passive:true}))
    return () => {
      events.forEach(name=>window.removeEventListener(name,finish))
      cancelAnimationFrame(raf)
    }
  },[])
  return <div ref={panel} className="opening" aria-hidden="true" onAnimationEnd={e=>{
    if (e.target === e.currentTarget) e.currentTarget.hidden = true
  }}>
    <div className="flex mono"><b>DESIGN</b><output>000</output></div>
    <div className="opening-name">{[...'Aman'].map((ch,i)=><span key={i}>{ch}</span>)}</div>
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

/* Creative live animated illustration for the Contact Thank You screen. */
export function ThanksArt() {
  return (
    <div className="thanksArt" aria-hidden="true">
      <svg viewBox="0 0 440 460" fill="none">
        <defs>
          <radialGradient id="ta-glow" cx="62%" cy="38%" r="54%">
            <stop offset="0%" stopColor="#ff4d1f" stopOpacity=".36" />
            <stop offset="52%" stopColor="#ff4d1f" stopOpacity=".08" />
            <stop offset="100%" stopColor="#ff4d1f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ta-arc" x1="76" y1="358" x2="352" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".14" />
            <stop offset="55%" stopColor="#ff4d1f" stopOpacity=".85" />
            <stop offset="100%" stopColor="#ff9a5c" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="ta-plane-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffaf5" />
            <stop offset="100%" stopColor="#e8e2d8" />
          </linearGradient>
        </defs>

        {/* Ambient glow + subtle editorial dot grid */}
        <rect width="440" height="460" fill="#0e0e0e" />
        <rect width="440" height="460" fill="url(#ta-glow)" />
        <g fill="#ffffff" opacity=".09">
          {Array.from({ length: 11 }, (_, r) =>
            Array.from({ length: 10 }, (_, c) => (
              <circle key={`${r}-${c}`} cx={32 + c * 42} cy={30 + r * 40} r="1.4" />
            )),
          )}
        </g>

        {/* Corner registration marks */}
        <g stroke="#ffffff" strokeOpacity=".22" strokeWidth="1.2">
          <path d="M26 20v12M20 26h12" />
          <path d="M414 20v12M408 26h12" />
          <path d="M26 428v12M20 434h12" />
          <path d="M414 428v12M408 434h12" />
        </g>

        {/* Back floating architectural card (Project brief wireframe) */}
        <g className="ta-card-back">
          <rect x="64" y="138" width="212" height="148" rx="16" fill="#171615" stroke="#ffffff" strokeOpacity=".12" strokeWidth="1.2" />
          <circle cx="88" cy="162" r="4" fill="#ff4d1f" opacity=".85" />
          <circle cx="102" cy="162" r="4" fill="#ffffff" opacity=".18" />
          <circle cx="116" cy="162" r="4" fill="#ffffff" opacity=".1" />
          <rect x="84" y="186" width="118" height="10" rx="5" fill="#f4f2ee" opacity=".24" />
          <rect x="84" y="206" width="154" height="7" rx="3.5" fill="#ffffff" opacity=".1" />
          <rect x="84" y="222" width="132" height="7" rx="3.5" fill="#ffffff" opacity=".08" />
          <rect x="84" y="246" width="66" height="20" rx="10" fill="#ff4d1f" opacity=".26" stroke="#ff4d1f" strokeOpacity=".55" />
        </g>

        {/* Front cream card (Confirmed brief badge) */}
        <g className="ta-card-front">
          <rect x="136" y="238" width="232" height="118" rx="18" fill="#f4f2ee" />
          <rect x="158" y="264" width="38" height="38" rx="19" fill="#ff4d1f" />
          <path d="M169 283l6 6 11-12" stroke="#fffaf5" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="210" y="268" width="112" height="10" rx="5" fill="#0e0e0e" opacity=".86" />
          <rect x="210" y="286" width="134" height="7" rx="3.5" fill="#0e0e0e" opacity=".24" />
          <rect x="158" y="320" width="62" height="14" rx="7" fill="#0e0e0e" opacity=".08" />
          <rect x="228" y="320" width="52" height="14" rx="7" fill="#22c55e" opacity=".18" />
          <circle cx="240" cy="327" r="3" fill="#22c55e" />
        </g>

        {/* Smooth sweeping Figma-style bezier launch curve */}
        <path
          className="ta-trail"
          d="M78 364 C132 318, 178 214, 344 106"
          stroke="url(#ta-arc)"
          strokeWidth="2.4"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <circle cx="78" cy="364" r="5" fill="#ff4d1f" />

        {/* Expanding radar confirmation rings around destination node */}
        <circle className="ta-ring" cx="344" cy="106" r="14" stroke="#ff4d1f" strokeWidth="1.6" />
        <circle className="ta-ring ta-ring-2" cx="344" cy="106" r="14" stroke="#ff9a5c" strokeWidth="1.2" />

        {/* Sculptural geometric paper plane gliding at destination */}
        <g className="ta-plane">
          <g transform="translate(300 72) rotate(-14)">
            <path d="M68 2L0 34l27 11L68 2Z" fill="url(#ta-plane-top)" />
            <path d="M68 2L27 45l4 23 13-16L68 2Z" fill="#ff4d1f" />
            <path d="M27 45l4 23 13-16-17-7Z" fill="#b82c0a" />
            <path d="M68 2L44 52l22 10L68 2Z" fill="#f4f2ee" opacity=".95" />
          </g>
        </g>

        {/* Travelling glowing signal dot along the curve */}
        <circle className="ta-dot" r="4.5" fill="#fffaf5">
          <animateMotion dur="3.4s" repeatCount="indefinite" path="M78 364 C132 318, 178 214, 344 106" />
        </circle>

        {/* Subtle status footer inside art card */}
        <g transform="translate(34 406)">
          <rect width="128" height="28" rx="14" fill="#ffffff" fillOpacity=".07" stroke="#ffffff" strokeOpacity=".12" />
          <circle cx="15" cy="14" r="3.8" fill="#22c55e" className="ta-live" />
          <text
            x="27"
            y="17.5"
            fill="#f4f2ee"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize="10"
            letterSpacing="1.1"
          >
            DISPATCHED
          </text>
        </g>
        <text
          x="406"
          y="424"
          textAnchor="end"
          fill="#8f8a82"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize="10"
          letterSpacing="1.1"
        >
          IST · 24H REPLY
        </text>
      </svg>
    </div>
  )
}
