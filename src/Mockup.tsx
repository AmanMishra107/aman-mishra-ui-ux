import { asset, type Project } from './data'
import { Art } from './ui'

// Each screen is a small, non-interactive piece of the case-study composition.
// Keep the artwork local so the same screens work in the extracted ZIP.
function Picture({ file, name = '', eager = false }: { file: string; name?: string; eager?: boolean }) {
  return (
    <img
      alt=""
      className={name}
      src={asset('portfolio/' + file)}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      fetchPriority={eager ? 'high' : 'auto'}
    />
  )
}

function Orvane({ phone }: { phone: boolean }) {
  return phone
    ? <Picture name="mk-watch-mobile" file="orvane/mk-mobile.webp" eager />
    : <Picture name="mk-watch-page" file="orvane/mk-desktop.webp" eager />
}

function Rove({ phone }: { phone: boolean }) {
  if (phone) return <Picture name="mk-rove-phone" file="rove/open1.webp" />
  return <>
    <Picture file="rove/mk-open0.webp" />
    <div className="mk-shoe-copy">
      <div className="mk-legend">01　 /　 FIELD NOTES</div>
      <div className="mk-display">BUILT FOR THE TRAIL.</div>
    </div>
    <Picture file="rove/mk-detail.webp" />
    <div className="mk-shoe-copy">
      <div className="mk-legend">02　 /　 THE COLLECTION</div>
      <div className="mk-display">FIND YOUR RIFT.</div>
      <Picture file="rove/mk-collection.webp" />
      <div className="mk-spread"><strong>RIFT 01</strong><div>Glacier / Volt　 ↗</div></div>
    </div>
    <Picture file="rove/mk-run.webp" />
  </>
}

function Mora({ phone }: { phone: boolean }) {
  // The card has a mobile concept. The case study uses the original desktop frame.
  return phone
    ? <Picture name="mk-mora-phone" file="mora/card-preview.webp" />
    : <Picture file="mora/screen-desktop.webp" />
}

function Orbit({ phone }: { phone: boolean }) {
  return phone
    ? <Picture file="tone-orbit/screen-mobile.webp" />
    : <Picture file="tone-orbit/screen-desktop.webp" />
}

function Kirti({ phone }: { phone: boolean }) {
  return phone
    ? <Picture file="kirti-kunj/screen-mobile.webp" />
    : <Picture file="kirti-kunj/screen-desktop.webp" />
}

function Kenzo({ phone }: { phone: boolean }) {
  return phone
    ? <Picture file="kenzo-fitness/screen-mobile.webp" />
    : <Picture file="kenzo-fitness/screen-desktop.webp" />
}

const screens: Record<string, React.ComponentType<{ phone: boolean }>> = {
  'orvane': Orvane, 'rove': Rove, 'mora': Mora, 'tone-orbit': Orbit,
  'kirti-kunj': Kirti, 'kenzo-fitness': Kenzo,
}

export function Mockup({ p }: { p: Project }) {
  const Screen = screens[p.slug]
  if (!Screen) return <Art p={p}/>
  return (
    <div className={'cover mockup mk-' + p.slug} role="img" aria-label={p.name + (p.presentation?.desktopOnly ? ' · desktop design with an adapted phone preview' : ' · mobile and desktop design mockup')}>
      <div className="mk-layout" aria-hidden="true">
        <div className="mk-desktop">
          <div className="mk-page"><Screen phone={false} /></div>
        </div>
        {(!p.presentation?.desktopOnly || p.slug === 'mora') && (
          <div className="mk-phone">
            <div className="mk-glass"><div className="mk-page"><Screen phone /></div></div>
          </div>
        )}
      </div>
    </div>
  )
}
