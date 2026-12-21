import { useEffect, useRef, useLayoutEffect, useSyncExternalStore, type ReactNode, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { asset, profile, type Project } from './data'

export const delay = (i: number) => ({ '--i': i }) as CSSProperties
export function Arrow({ tilt = false }: { tilt?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ rotate: tilt ? '-45deg' : '' }}
    >
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  )
}
export function Disc() {
  return (
    <span className="disc">
      <Arrow />
    </span>
  )
}
export function Pill({
  to,
  children,
  tone = '',
}: {
  to: string
  children: ReactNode
  tone?: string
}) {
  return (
    <Link className={'pill ' + tone} to={to}>
      {children}
      <Disc />
    </Link>
  )
}
export function Out({
  href,
  children,
  style = 'uline',
}: {
  href: string
  children: ReactNode
  style?: string
}) {
  return (
    <a className={style} target="_blank" rel="noopener noreferrer" href={href}>
      {children}
      <Arrow tilt />
      <span className="sr"> (opens in a new tab)</span>
    </a>
  )
}
export function Avatar() {
  return (
    <span className="avatar" aria-hidden="true">
      {profile.avatar ? <img src={asset(profile.avatar)} width="36" height="36" alt="" /> : 'AM'}
    </span>
  )
}
export function Portrait({ slot }: { slot: 'hero' | 'closing' | 'about' }) {
  const photo = profile[slot] || profile.hero || profile.avatar
  return (
    <div
      className={
        'art ' +
        (photo ? 'portrait' : 'studio') +
        (photo && photo === profile.avatar ? ' inset' : '')
      }
    >
      <img
        alt={photo ? 'Aman Mishra' : 'AM monogram on an illustrated studio monitor'}
        width="1254"
        height="1254"
        src={asset(photo || 'portfolio/profile/studio.svg')}
        loading={slot === 'hero' ? 'eager' : 'lazy'}
        fetchPriority={slot === 'hero' ? 'high' : 'auto'}
      />
      {slot === 'closing' && profile.smile && (
        <img
          className="smile"
          src={asset(profile.smile)}
          alt=""
          width="1254"
          height="1254"
          loading="lazy"
        />
      )}
    </div>
  )
}
export function CV({ small = false }: { small?: boolean }) {
  return profile.cv ? (
    <>
      <a className={'pill ' + (small ? '' : 'accent')} href={asset(profile.cv)} download>
        Download CV
        <Disc />
      </a>
      <Out href={asset(profile.cv)}>{small ? 'View PDF · 1 page' : 'View in browser'}</Out>
    </>
  ) : small ? (
    <Pill to="/#resume">View résumé</Pill>
  ) : (
    <Pill to="/contact" tone="accent">
      Get in touch
    </Pill>
  )
}
export function Fit({ footer = false }: { footer?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = wrap.current!,
      word = el.querySelector<HTMLElement>('strong')!
    let alive = true
    const resize = () => {
      if (!alive || !el.clientWidth || !word.getBoundingClientRect().width) return
      const ratio = el.clientWidth / word.getBoundingClientRect().width
      if (isFinite(ratio) && Math.abs(1 - ratio) > 0.0005)
        word.style.fontSize = parseFloat(getComputedStyle(word).fontSize) * ratio + 'px'
    }
    const obs = new ResizeObserver(resize)
    obs.observe(el)
    resize()
    document.fonts.ready.then(resize)
    return () => {
      alive = false
      obs.disconnect()
    }
  }, [])
  return (
    <div ref={wrap} aria-hidden="true" className={footer ? 'signature' : 'bigName'}>
      {!footer && <span>&lt;h1&gt;</span>}
      <strong>
        {[...(footer ? 'Aman' : 'AMAN')].map((ch, i) => (
          <span style={delay(i)} key={i} data-ch={footer ? ch : undefined}>
            {ch}
          </span>
        ))}
      </strong>
      {!footer && <span>&lt;/h1&gt;</span>}
    </div>
  )
}

export function Wave() {
  return (
    <span className="wave" aria-hidden="true">
      {Array.from({ length: 51 }, (_, i) => (
        <i
          key={i}
          style={{ height: 14 + Math.abs(Math.sin(i * 17) * Math.cos(i / 7)) * 86 + '%' }}
        />
      ))}
    </span>
  )
}
export function Art({ p }: { p: Project }) {
  const src =
    p.cover ||
    (
      { trail: 'portfolio/rove/poster.svg', cafe: 'portfolio/mora/poster.svg' } as Record<
        string,
        string
      >
    )[p.theme]
  return (
    <div className={'cover ' + p.theme} role="img" aria-label={p.coverAlt}>
      {src ? (
        <>
          <img
            width={800}
            height={800}
            alt=""
            loading="lazy"
            className={p.cover ? 'approved' : ''}
            src={asset(src)}
          />
          {p.theme === 'gems' && (
            <span className="jewel-type" aria-hidden="true">
              Kirti Kunj<small>JEWELLERS</small>
            </span>
          )}
          {p.theme === 'fitness' && (
            <span className="gym-type" aria-hidden="true">
              KENZO<small>FITNESS</small>
            </span>
          )}
          {p.foreground && (
            <img className="foreground" loading="lazy" alt="" src={asset(p.foreground)} />
          )}
        </>
      ) : p.theme === 'audio' ? (
        <div className="orbit">
          <span>Tōne Orbit</span>
          <div className="dial">
            <i />
          </div>
          <div>
            <Wave />
            00:12
          </div>
        </div>
      ) : (
        <div className="generic">{p.name}</div>
      )}
    </div>
  )
}
export function Heading({
  title,
  children,
  num,
}: {
  title: string
  children?: ReactNode
  num?: string
}) {
  return (
    <div className="heading">
      <h2 data-rise>
        {title.split(' ').map((word, i) => <span key={i} style={delay(i)} className="rise-word">{word}{i < title.split(' ').length - 1 ? ' ' : ''}</span>)}
        {num && <sup>({num})</sup>}
      </h2>
      {children && <div data-rise>{children}</div>}
    </div>
  )
}

export function useDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!,
      body = document.body,
      overflow = body.style.overflow,
      active = document.activeElement as HTMLElement
    body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      body.style.overflow = overflow
      dialog.close()
      active?.focus({ preventScroll: true })
    }
  }, [])
  return ref
}
/* Shared 1-second IST clock store so every dot-matrix clock ticks in lockstep. */
const istFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})
const readIst = () => istFmt.format(new Date())
let istNow = readIst()
const istSubs = new Set<() => void>()
let istTimer: number | undefined
function subIst(cb: () => void) {
  istSubs.add(cb)
  if (!istTimer) {
    istNow = readIst()
    istTimer = window.setInterval(() => {
      istNow = readIst()
      istSubs.forEach((fn) => fn())
    }, 1000)
  }
  return () => {
    istSubs.delete(cb)
    if (!istSubs.size && istTimer) {
      clearInterval(istTimer)
      istTimer = undefined
    }
  }
}

const DOT_FONT: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  ':': ['0', '1', '0', '1', '0'],
}

export function LiveClock({ compact = false }: { compact?: boolean }) {
  const time = useSyncExternalStore(subIst, () => istNow, () => istNow)
  const chars = [...time]
  const step = 3.2
  const r = 1.15
  let cursorX = 0
  const dots: ReactNode[] = []
  chars.forEach((ch, ci) => {
    const grid = DOT_FONT[ch] ?? DOT_FONT['0']
    const isColon = ch === ':'
    const cols = grid[0].length
    grid.forEach((row, ry) => {
      for (let rx = 0; rx < cols; rx++) {
        const on = row[rx] === '1'
        dots.push(
          <circle
            key={`${ci}-${ry}-${rx}`}
            cx={cursorX + rx * step + r}
            cy={ry * step + r}
            r={r}
            className={isColon ? (on ? 'dotColon' : 'dotOff') : on ? 'dotOn' : 'dotOff'}
          />,
        )
      }
    })
    cursorX += cols * step + (isColon ? 2.4 : 2.8)
  })
  const w = Math.max(0, cursorX - 2.8)
  const h = 4 * step + r * 2
  const even = Number(time.slice(-2)) % 2 === 0
  return (
    <span className={'istClock' + (compact ? ' compact' : '')}>
      <span className="istLabel">
        <i className="istPulse" aria-hidden="true" />
        India · IST
      </span>
      <time
        dateTime={time}
        aria-label={`Current time in India: ${time} IST`}
        className={'dotMatrix' + (even ? ' tick' : '')}
      >
        <svg viewBox={`0 0 ${w.toFixed(1)} ${h.toFixed(1)}`} aria-hidden="true">
          {dots}
        </svg>
      </time>
    </span>
  )
}

export function Cursor() {
  const cursor = useRef<HTMLDivElement>(null)
  const { key } = useLocation()
  useEffect(() => {
    const el = cursor.current!,
      media = matchMedia(
        '(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference) and (forced-colors:none)',
      )
    let x = 0,
      y = 0,
      a = 0,
      b = 0,
      id = 0
    function frame() {
      a += (x - a) * 0.4
      b += (y - b) * 0.4
      el.style.transform = 'translate3d(' + a + 'px,' + b + 'px,0)'
      id = Math.abs(a - x) + Math.abs(b - y) > 0.4 ? requestAnimationFrame(frame) : 0
    }
    function hide() {
      el.hidden = true
      document.body.classList.remove('custom')
    }
    function move(e: PointerEvent) {
      const t = e.target as HTMLElement
      if (
        !media.matches ||
        e.pointerType !== 'mouse' ||
        t.closest('input,select,textarea,label,dialog') ||
        e.clientX >= document.documentElement.clientWidth
      ) {
        hide()
        return
      }
      x = e.clientX
      y = e.clientY
      if (el.hidden) {
        a = x
        b = y
        el.hidden = false
        document.body.classList.add('custom')
      }
      const art = t.closest('.caseLink')
      el.className = art
        ? 'caseDot'
        : t.closest('button,a,summary')
          ? 'linkDot'
          : t.closest('.dark,.stage,.cover,footer')
            ? 'lightDot'
            : ''
      if (!id) frame()
    }
    let refreshRaf = 0
    let lastCls = ''
    const runRefresh = () => {
      refreshRaf = 0
      if (el.hidden) return
      const t = document.elementFromPoint(x, y)
      if (!t || t.closest('input,select,textarea,label,dialog')) { hide(); return }
      const cls = t.closest('.caseLink') ? 'caseDot' : t.closest('button,a,summary') ?
        'linkDot' : t.closest('.dark,.stage,.cover,footer') ? 'lightDot' : ''
      if (cls !== lastCls) {
        lastCls = cls
        el.className = cls
      }
    }
    const refresh = () => {
      if (!el.hidden && !refreshRaf) refreshRaf = requestAnimationFrame(runRefresh)
    }
    window.addEventListener('scroll', refresh, { passive: true })
    document.addEventListener('keydown', hide)
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    media.addEventListener('change', hide)
    return () => {
      hide()
      cancelAnimationFrame(id)
      cancelAnimationFrame(refreshRaf)
      window.removeEventListener('scroll', refresh)
      document.removeEventListener('keydown', hide)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      media.removeEventListener('change', hide)
    }
  }, [key])
  return (
    <div id="pointer" ref={cursor} hidden aria-hidden="true">
      <span>View case</span>
    </div>
  )
}
