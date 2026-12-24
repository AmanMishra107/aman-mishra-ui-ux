import { useEffect, useRef } from 'react'
import { asset } from './data'

// Alternate close-ups with wider scenes. Crop only inside the moving tiles.
const scenes = [
  ['orvane/10-Closing-credits.webp', '84% 50%'],
  ['rove/assets/run.jpg', '52% 50%'],
  ['kirti-kunj/06-Collections.webp', '50% 32%'],
  ['orvane/03-Identity.webp', '100% 50%'],
  ['rove/assets/hero.jpg', '82% 50%'],
  ['kenzo-fitness/07-Training.webp', '50% 24%'],
  ['orvane/07-The-movement.webp', '10% 50%'],
  ['rove/assets/collection.jpg', '55% 50%'],
]

export function PhotoTrail() {
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const plane = layer.current!
    const zone = plane.parentElement!
    const tiles = Array.from(plane.querySelectorAll('img'))
    const enabled = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
    let current = 0
    let lastX = 0, lastY = 0, lastTime = -Infinity
    let pending = 0, nextX = 0, nextY = 0
    let level = 0
    const paint = (now: number) => {
      pending = 0
      const tile = tiles[current]
      const w = tile.offsetWidth, h = tile.offsetHeight
      const distance = Math.hypot(nextX - lastX, nextY - lastY)
      if (!w || (distance < w * .39 && now - lastTime < 640)) return
      if (now - lastTime < 36) {
        pending = requestAnimationFrame(paint)
        return
      }
      const rect = plane.getBoundingClientRect()
      const x = nextX - rect.left - w / 2
      const y = nextY - rect.top - h / 2
      const turn = (Math.random() - .5) * 16
      tile.getAnimations().forEach(a => a.cancel())
      tile.style.left = x + 'px'
      tile.style.top = y + 'px'
      tile.style.zIndex = String(++level)
      tile.style.rotate = turn + 'deg'
      tile.animate([
        { transform: 'translateY(0) scale(.6)', opacity: 0, offset: 0, easing:'cubic-bezier(.16,.8,.23,1)' },
        { transform: 'translateY(0) scale(1)', opacity: 1, offset: .22 },
        { transform: 'translateY(0) scale(1)', opacity: 1, offset: .41, easing:'cubic-bezier(.36,.01,.69,.86)' },
        { transform: 'translateY(40px) scale(.85)', opacity: 0, offset: 1 },
      ], {duration: 860, fill: 'none'})
      lastX = nextX
      lastY = nextY
      lastTime = now
      current = (current + 1) % tiles.length
    }
    const move = (e: PointerEvent) => {
      if (!enabled.matches || e.pointerType !== 'mouse' || e.buttons > 1) return
      nextX = e.clientX
      nextY = e.clientY
      if (!pending) pending = requestAnimationFrame(paint)
    }
    const leave = () => {
      cancelAnimationFrame(pending)
      pending = 0
      lastTime = -Infinity
    }
    const reset = () => {
      leave()
      tiles.forEach(img => img.getAnimations().forEach(a=>a.cancel()))
    }
    zone.addEventListener('pointermove',move,{passive:true})
    zone.addEventListener('pointerdown',move,{passive:true})
    zone.addEventListener('pointerleave',leave)
    enabled.addEventListener('change', reset)
    return () => {
      reset()
      zone.removeEventListener('pointermove', move)
      zone.removeEventListener('pointerdown',move)
      zone.removeEventListener('pointerleave',leave)
      enabled.removeEventListener('change', reset)
    }
  }, [])
  return <div className="photo-trail" ref={layer} aria-hidden="true">
    {scenes.map(([file,position])=><img key={file} alt="" width="150" height="187" src={asset('portfolio/'+file)} style={{objectPosition:position}} loading="lazy" decoding="async" />)}
  </div>
}
