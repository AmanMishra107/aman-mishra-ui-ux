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
  return <>
    <div className="mk-spread mk-mora-nav">
      <div>{phone ? '☰' : 'Menu　 Our space'}</div>
      <div className="mk-medallion">✳</div>
      <div>Book a table　↗</div>
    </div>
    {phone ? <Picture file="mora/poster.svg" /> :
      <div className="mk-mora-hero">
        <div><div className="mk-legend">BANDRA · MUMBAI</div><div className="mk-serif">Mora</div>
        <div className="mk-cta">Book a table　↗</div></div>
        <div className="mk-cup"><Picture file="mora/poster.svg" /></div>
      </div>}
    <div className="mk-mora-intro">
      <div className="mk-legend">✳　 ALL DAY CAFÉ　 ✳</div>
      <div className="mk-serif">{phone ? <>Coffee, brunch<br/>and a table for two.</> : <>Slow mornings in<br/>the heart of Bandra.</>}</div>
      <div className="mk-cta">{phone ? 'Book a table　↗' : 'Explore the menu　↓'}</div>
    </div>
    <div className="mk-checks" />
    <div className="mk-mora-menu">
      <div className="mk-serif">On the menu</div>
      <div className="mk-spread"><div>Coffee</div><div>Breakfast</div><div>Brunch</div><div>Bakery</div></div>
      {['Espresso','Flat white','Cappuccino','Iced latte'].map((drink,i) =>
        <div className="mk-spread" key={drink}><div>{drink}</div><div>0{i+1}　✳</div></div>)}
    </div>
    <div className="mk-table"><div className="mk-legend">AT MORA</div><div className="mk-serif">Find a table</div>
      <div className="mk-spread"><div>Courtyard　⌄</div><div>2 guests　⌄</div><div>10 AM　⌄</div></div>
      <div className="mk-cta">Review reservation　↗</div>
    </div>
    <div className="mk-checks" />
    <Picture file="mora/poster.svg" />
  </>
}

function Orbit({ phone }: { phone: boolean }) {
  return <>
    <div className="mk-spread mk-orbit-nav">
      <strong>◉ Tōne</strong><div>{phone ? 'MENU　≡' : 'Overview　　 Sound　　 Gallery　　 ↗'}</div>
    </div>
    <div className="mk-audio-hero">
      <div className="mk-legend">WIRELESS SPEAKER　 /　 01</div>
      <div className="mk-orbit-type">Orbit</div>
      <div className="mk-product"><div className="mk-dial"><div/></div></div>
      <div className="mk-transport">
        <div className="mk-legend">SOUND PREVIEW</div>
        <div className="mk-sound">{Array.from({length: 32},(_,i) =>
          <div key={i} style={{ height: (18+Math.abs(76*Math.cos(i*.32)*Math.sin(i*.82)))+'%' }} />)}</div>
        <div>00:12</div>
      </div>
    </div>
    <div className="mk-audio-panel">
      <div className="mk-legend">01　 /　 CONTROL</div>
      <div className="mk-serif">One dial.<br/>All the volume.</div>
      <div className="mk-dial"><div/></div>
    </div>
    <div className="mk-audio-grid">
      <div className="mk-legend">02　 /　 GALLERY</div>
      <div className="mk-serif">A closer look.</div>
      <div className="mk-spread"><div className="mk-mesh"/><div className="mk-orbit-tile"><div className="mk-dial"><div/></div></div></div>
    </div>
    <div className="mk-orbit-type">Tōne</div>
  </>
}

function Kirti({ phone }: { phone: boolean }) {
  const model = 'kirti-kunj/model.webp'
  return <>
    <div className="mk-spread mk-jewel-nav">
      <div>{phone ? '☰' : 'Collections　　 Jewellery'}</div>
      <div className="mk-jewel-logo">Kirti Kunj<div>JEWELLERS</div></div>
      <div>{phone ? '♡' : 'Our story　　 ♡'}</div>
    </div>
    <div className="mk-jewel-hero">
      <Picture file={model} />
      <div><div className="mk-legend">THE COLLECTION</div><div className="mk-serif">A touch<br/>of gold.</div>
      <div className="mk-cta">Explore collections　↗</div></div>
    </div>
    <div className="mk-jewel-tiles">
      <div className="mk-legend">✧　 KIRTI KUNJ　 ✧</div>
      <div className="mk-serif">Shop by category</div>
      <div className="mk-spread">
        {['Earrings','Rings','Pendants'].map((kind,i)=><div key={kind}>
          <div className={'mk-gem mk-gem-'+i}>{i===1 ? <div/> : <Picture file={model}/>}</div>{kind}
        </div>)}
      </div>
    </div>
    <div className="mk-jewel-detail"><div><Picture file={model}/></div>
      <div className="mk-serif">The finer<br/>details.<div className="mk-legend">VIEW PENDANTS　↗</div></div></div>
    <div className="mk-jewel-tiles"><div className="mk-legend">THE EDIT</div>
      <div className="mk-serif">Everyday pieces</div>
      <div className="mk-feature-jewel"><Picture file={model} /></div>
    </div>
  </>
}

function Kenzo({ phone }: { phone: boolean }) {
  return <>
    <div className="mk-spread mk-gym-nav">
      <strong>KENZO<i>✳</i></strong>
      <div>{phone ? 'MENU　☰' : 'PLANS　　 TRAINERS　　 EXERCISE　　 JOIN　↗'}</div>
    </div>
    <div className="mk-gym-hero"><div className="mk-display">KENZO</div>
      <Picture file="kenzo-fitness/mk-athlete-rgba.webp" />
      <div className="mk-spread"><div>STRENGTH<br/> &amp; SKILL</div><div className="mk-cta">VIEW PLANS　↗</div></div>
    </div>
    <div className="mk-ticker">TRAIN　✳　MOVE　✳　REPEAT　✳　TRAIN　✳　MOVE</div>
    <div className="mk-plans">
      <div className="mk-legend">01　 /　 PROGRAMMES</div>
      <div className="mk-display">CHOOSE YOUR GOAL.</div>
      {['STRENGTH & SKILL','FAT LOSS','HIIT PERFORMANCE'].map((title,i)=>
        <div key={title} className="mk-spread"><div>0{i+1}</div><div>{title}</div><div>↗</div></div>)}
    </div>
    <div className="mk-gym-coach">
      <Picture file="kenzo-fitness/mk-athlete-rgba.webp" />
      <div className="mk-display">MEET THE<br/>TRAINERS.</div>
    </div>
    <div className="mk-gym-hero"><div className="mk-display">KENZO</div></div>
  </>
}

const screens: Record<string, React.ComponentType<{ phone: boolean }>> = {
  'orvane': Orvane, 'rove': Rove, 'mora': Mora, 'tone-orbit': Orbit,
  'kirti-kunj': Kirti, 'kenzo-fitness': Kenzo,
}

export function Mockup({ p }: { p: Project }) {
  const Screen = screens[p.slug]
  if (!Screen) return <Art p={p}/>
  return (
    <div className={'cover mockup mk-' + p.slug} role="img" aria-label={p.name + ' · mobile and desktop design mockup'}>
      <div className="mk-layout" aria-hidden="true">
        <div className="mk-desktop">
          <div className="mk-page"><Screen phone={false} /></div>
        </div>
        <div className="mk-phone">
          <div className="mk-glass"><div className="mk-page"><Screen phone /></div></div>
        </div>
      </div>
    </div>
  )
}
