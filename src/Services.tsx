import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { services, processSteps, two, related, asset } from './data'
import { Heading, Pill, Disc } from './ui'
import { Weave, WireframePattern } from './Details'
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
export function Services() {
  const [category, setCat] = useState('All'),
    [id, setID] = useState('')
  useEffect(() => {
    const list = document.querySelectorAll('.offering')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setID(e.target.id)
        }),
      { rootMargin: '-25% 0px -50% 0px' },
    )
    list.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return (
    <div className="wrap inner">
      <section className="lead">
        <h1>From first sketch to working interface.</h1>
        <div>
          <p>I design the steps, build the interaction and check how it behaves on a phone.</p>
          <Pill to="/contact" tone="accent">Start a project</Pill>
        </div>
      </section>
      <div className="serviceList">
        <nav aria-label="Choose a service" className="strip">
          {services.map((s,i) => (
            <Link key={s.id} to={'#' + s.id} aria-current={s.id === id ? 'location' : undefined}>
              <small className="mono">{two(i+1)}</small>{s.name}
              <small className="mono">{['User flows','Responsive layouts','Interactive screens','Product to checkout','Browser testing','Responsive checks'][i]}</small>
            </Link>
          ))}
        </nav>
        {services.map((s, i) => (
          <section id={s.id} className="offering" key={s.id}>
            <div>
              <span className="mono">
                {two(i + 1)} / {two(services.length)}
              </span>
              <h2>{s.name}</h2>
              <p>{s.problem}</p>
              <h3>What I deliver</h3>
              <p>{s.output}</p>
              <Link className="uline" to={'/works/' + related(i).slug}>
                Explore {related(i).name}
              </Link>
            </div>
            <Link to={'/works/' + related(i).slug} className="caseLink" aria-label={'Explore '+related(i).name}>
              <ServiceArt i={i} />
            </Link>
          </section>
        ))}
      </div>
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
      <Process />
      <Link className="discuss section" to="/contact">
        Let’s talk about your project
        <Disc />
      </Link>
    </div>
  )
}
