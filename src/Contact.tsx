import { useState, useRef, useEffect, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { services, profile, two, asset } from './data'
import { Out, Disc, Pill, LiveClock } from './ui'
import { initial, validate, briefText, copyBrief, review, type Issues, type Draft } from './enquiry'
const steps = ['Services', 'Scope', 'Details', 'Review']
const questions = [
  'What do you need?',
  'Scope and timing',
  'About you',
  'Review your brief',
]
const projects = [
  ['Landing page','One page with a single goal'],
  ['Business website','About five to eight pages'],
  ['Larger website','More pages, a CMS or integrations'],
  ['Online store','Products, cart and checkout'],
  ['Not sure yet','Help me choose a scope'],
]
const budgets = ['Under ₹25,000','₹25,000 – ₹50,000','₹50,000 – ₹1,00,000','Above ₹1,00,000']
const launches = ['As soon as possible','In 1 to 3 months','In 3 to 6 months','Just planning ahead']
const regions = new Intl.DisplayNames(['en'], {type:'region'})
const countries = 'AW AF AO AI AX AL AD AE AR AM AS AQ TF AG AU AT AZ BI BE BJ BQ BF BD BG BH BS BA BL BY BZ BM BO BR BB BN BT BV BW CF CA CC CH CL CN CI CM CD CG CK CO KM CV CR CU CW CX KY CY CZ DE DJ DM DK DO DZ EC EG ER EH ES EE ET FI FJ FK FR FO FM GA GB GE GG GH GI GN GP GM GW GQ GR GD GL GT GF GU GY HK HM HN HR HT HU ID IM IN IO IE IR IQ IS IL IT JM JE JO JP KZ KE KG KH KI KN KR KW LA LB LR LY LC LI LK LS LT LU LV MO MF MA MC MD MG MV MX MH MK ML MT MM ME MN MP MZ MR MS MQ MU MW MY YT NA NC NE NF NG NI NU NL NO NP NR NZ OM PK PA PN PE PH PW PG PL PR KP PT PY PS PF QA RE RO RU RW SA SD SN SG GS SH SJ SB SL SV SM SO PM RS SS ST SR SK SI SE SZ SX SC SY TC TD TG TH TJ TK TM TL TO TT TN TR TV TW TZ UG UA UM UY US UZ VA VC VE VG VI VN VU WF WS YE ZA ZM ZW'.split(' ').map(c=>regions.of(c) || c).sort((a,b)=>a.localeCompare(b))
function ProjectPicker({value,select,invalid}:{value:string;select:(v:string)=>void;invalid:boolean}) {
  const [open, toggle] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const selected = projects.find(([name])=>name===value)
  const close = () => { toggle(false); trigger.current?.focus({preventScroll:true}) }
  useEffect(()=>{
    if(open){
      const group=trigger.current?.parentElement
      ;(group?.querySelector<HTMLInputElement>('input:checked') || group?.querySelector<HTMLInputElement>('input'))?.focus({preventScroll:true})
    }
  },[open])
  return <div className="scope-picker" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) toggle(false)}}
    onKeyDown={e=>{if(e.key==='Escape' && open){e.preventDefault();close()}}}>
    <button type="button" ref={trigger} aria-expanded={open} aria-controls="project-types"
      aria-invalid={invalid} aria-describedby={invalid?'err-project':undefined} onClick={()=>toggle(!open)}
      onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();toggle(true)}}}>
      <span>{value || 'Choose a project type'}{selected && <small>{selected[1]}</small>}</span>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg>
    </button>
    <div hidden={!open} id="project-types" role="radiogroup" aria-label="Project">
      {projects.map(([name,help])=><label key={name} onMouseDown={e=>e.preventDefault()}>
        <input type="radio" name="project" value={name} checked={value===name}
          onChange={()=>select(name)} onClick={e=>{if(e.detail>0) {select(name);close()}}}
          onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(name);close()}}} />
        <span>{name}<small>{help}</small></span>
      </label>)}
    </div>
  </div>
}
const DRAFT_KEY = 'amanEnquiryDraft'

function strField(value: unknown, fallback = '', max = 2000): string {
  return typeof value === 'string' ? value.slice(0, max) : fallback
}

function loadDraft(): { d: Draft; step: number; max: number } {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (raw && raw.length < 20000) {
      const parsed = JSON.parse(raw) as { d?: Record<string, unknown>; step?: unknown; max?: unknown }
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.d && typeof parsed.d === 'object' && !Array.isArray(parsed.d)) {
        const pd = parsed.d
        const safeServices = Array.isArray(pd.services)
          ? pd.services.filter((x): x is string => typeof x === 'string').slice(0, 10).map((x) => x.slice(0, 80))
          : initial.services
        const d: Draft = {
          services: safeServices,
          project: strField(pd.project, initial.project, 120),
          budget: strField(pd.budget, initial.budget, 120),
          launch: strField(pd.launch, initial.launch, 120),
          name: strField(pd.name, initial.name, 120),
          email: strField(pd.email, initial.email, 180),
          country: strField(pd.country, initial.country, 120),
          website: strField(pd.website, initial.website, 240),
          brief: strField(pd.brief, initial.brief, 2000),
        }
        const s = typeof parsed.step === 'number' && Number.isFinite(parsed.step)
          ? Math.max(0, Math.min(3, Math.trunc(parsed.step)))
          : 0
        const m = typeof parsed.max === 'number' && Number.isFinite(parsed.max)
          ? Math.max(s, Math.min(3, Math.trunc(parsed.max)))
          : s
        return { d, step: s, max: m }
      }
    }
  } catch {}
  return { d: initial, step: 0, max: 0 }
}

function Enquiry({ onSent }: { onSent: (draft: Draft) => void }) {
  const [saved] = useState(loadDraft)
  const [d, change] = useState<Draft>(saved.d),
    [step, setStep] = useState(saved.step),
    [max, visited] = useState(saved.max),
    [issues, show] = useState<Issues>({}),
    [status, setStatus] = useState(''),
    [statusTone, setStatusTone] = useState<'info' | 'error' | 'ok'>('info'),
    [sending, setSending] = useState(false),
    [sent, setSent] = useState(false),
    [company, setCompany] = useState('')
  const form = useRef<HTMLFormElement>(null),
    focus = useRef(false)
  const text = briefText(d)

  // Persist draft in sessionStorage so opening Privacy Policy and pressing Back keeps every answer & step.
  useEffect(() => {
    if (sent) return
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ d, step, max }))
    } catch {}
  }, [d, step, max, sent])
  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    change((prev) => ({ ...prev, [key]: value }))
    show((prev) => ({ ...prev, [key]: undefined }))
    setStatus('')
  }
  function go(i: number) {
    if (i > step) {
      for (let s = step; s < i; s++) {
        const bad = validate(d, s)
        if (Object.keys(bad).length) {
          show(bad)
          setStep(s)
          requestAnimationFrame(() =>
            form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(),
          )
          return
        }
      }
    }
    focus.current = true
    setStatus('')
    setStep(i)
    visited(Math.max(max, i))
    show({})
  }
  useEffect(() => {
    if (focus.current) {
      form.current?.querySelector('h2')?.focus({ preventScroll: true })
      form.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' })
      focus.current = false
    }
  }, [step, sent])
  const sendEnquiry = async () => {
    if (sending) return
    for (let s = 0; s < 3; s++) {
      const bad = validate(d, s)
      if (Object.keys(bad).length) {
        show(bad)
        setStep(s)
        requestAnimationFrame(() =>
          form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus(),
        )
        return
      }
    }
    setSending(true)
    setStatus('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...d, company }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        error?: string
        code?: string
        fallback?: string
        clientPayload?: Record<string, string>
      }
      // If Web3Forms blocked Vercel's serverless IP, submit directly from the visitor's browser.
      if (!data.ok && data.fallback === 'web3forms_client' && data.clientPayload) {
        const directRes = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(data.clientPayload),
        })
        const directData = (await directRes.json().catch(() => ({}))) as {
          success?: boolean
          message?: string
        }
        if (!directRes.ok || directData.success !== true) {
          setStatusTone('error')
          setStatus(
            directData.message
              ? `Email delivery failed (${directData.message}). Please try copying the brief.`
              : 'Email delivery failed. Please try copying the brief.',
          )
          return
        }
        try {
          sessionStorage.removeItem(DRAFT_KEY)
        } catch {}
        onSent(d)
        return
      }
      if (!res.ok || !data.ok) {
        setStatusTone('error')
        setStatus(
          data.code === 'NOT_CONFIGURED' || res.status === 404
            ? 'Direct sending activates once deployed on Vercel with an email key. You can copy your brief below right now.'
            : data.error || 'Could not send right now. Please try again or copy your brief below.',
        )
        return
      }
      try {
        sessionStorage.removeItem(DRAFT_KEY)
      } catch {}
      onSent(d)
      return
    } catch {
      setStatusTone('error')
      setStatus('Network error while sending. You can retry or copy your brief below.')
    } finally {
      setSending(false)
    }
  }
  const resetForm = () => {
    try {
      sessionStorage.removeItem(DRAFT_KEY)
    } catch {}
    change(initial)
    setStep(0)
    visited(0)
    show({})
    setStatus('')
    setCompany('')
    setSent(false)
    focus.current = true
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (step < 3) go(step + 1)
    else sendEnquiry()
  }
  async function copy() {
    if (await copyBrief(text, (value) => navigator.clipboard.writeText(value))) {
      setStatusTone('ok')
      setStatus('Copied. Paste the brief into your message and send it to Aman.')
    } else {
      setStatusTone('info')
      setStatus('Select the text below, copy it and paste it into your message.')
      requestAnimationFrame(() => form.current?.querySelector('textarea')?.select())
    }
  }
  const error = (k: keyof Draft) =>
    issues[k] && (
      <small id={'err-' + k} role="alert">
        {issues[k]}
      </small>
    )
  const attrs = (key: keyof Draft) => ({
    'aria-invalid': !!issues[key],
    'aria-describedby': issues[key] ? 'err-' + key : undefined,
  })
  const chips = (k:'budget'|'launch',title:string,items:string[]) =>
    <fieldset className="scope-group"><legend>{title}</legend>
      <div className="chip-list">{items.map(value=><label key={value}>
        <input type="radio" name={k} value={value} checked={d[k]===value} {...attrs(k)}
          onChange={()=>update(k,value)} />{value}
      </label>)}</div>{error(k)}
    </fieldset>
  const field = (k: 'name'|'email'|'country'|'website'|'brief', label:string) => {
    const required = k==='name'||k==='email'
    const props = {id:k, value:d[k],required,...attrs(k),
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>update(k,e.target.value)}
    return <div className="field">
      <label htmlFor={k}>{label}{!required && <span>optional</span>}</label>
      {k==='country' ? <select {...props} autoComplete="country-name">
        <option value="">Select your country</option>
        {countries.map(c=><option key={c}>{c}</option>)}
      </select> : k==='brief' ? <textarea {...props} rows={4} maxLength={1200}
          placeholder="What would you like to change, and how will you know it worked?" /> :
        <input {...props} type={k==='email'?'email':'text'} inputMode={k==='website'?'url':undefined}
          placeholder={k==='website'?'yourcompany.com':undefined} autoComplete={k==='website'?'url':k} />}
      {error(k)}
    </div>
  }
  if (sent) {
    return (
      <form ref={form} className="enquiry-sent" onSubmit={(e) => e.preventDefault()}>
        <div className="form-stage">
          <span className="sent-badge" aria-hidden="true">✓</span>
          <h2 tabIndex={-1}>Enquiry sent</h2>
          <p className="form-hint">
            Thanks, <b>{d.name}</b>. Your project brief for <b>{d.project}</b> has been sent. Aman will reply to <b>{d.email}</b>.
          </p>
          <div className="sent-summary">
            <p><b>Services</b> {d.services.join(', ')}</p>
            <p><b>Budget</b> {d.budget}</p>
            <p><b>Timing</b> {d.launch}</p>
          </div>
          <div className="sent-actions">
            <button type="button" className="pill" onClick={resetForm}>
              Start another brief
              <Disc />
            </button>
            <button type="button" className="uline" onClick={copy}>
              Copy brief
            </button>
          </div>
          {status && <p role="status" className={'form-status ' + statusTone}>{status}</p>}
        </div>
      </form>
    )
  }
  return (
    <form ref={form} onSubmit={submit} noValidate>
      {/* Hidden anti-spam honeypot field */}
      <input
        type="text"
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hp-field"
      />
      <div className="stepper" style={{ '--at': ((step + 1) / 4) * 100 + '%' } as React.CSSProperties}>
        {steps.map((s, i) => (
          <button
            type="button"
            key={s}
            disabled={i > max}
            aria-current={step === i ? 'step' : undefined}
            onClick={() => {if(i!==step) go(i)}}
          >
            <span>{two(i + 1)}</span> {s}
          </button>
        ))}
      </div>
      <div className="form-stage" key={step}>
      <h2 tabIndex={-1}>{questions[step]}</h2>
      {step === 0 && (
        <fieldset>
          <legend>Choose as many as apply.</legend>
          <div className="checks">
            {services.map((s) => (
              <label key={s.id}>
                <input
                  type="checkbox"
                  value={s.name}
                  checked={d.services.includes(s.name)}
                  onChange={(e) =>
                    update(
                      'services',
                      e.target.checked
                        ? [...d.services, s.name]
                        : d.services.filter((x) => x !== s.name),
                    )
                  }
                  {...attrs('services')}
                />
                <span>{s.name}<span className="service-note">{s.hint}</span></span>
              </label>
            ))}
          </div>
          {error('services')}
        </fieldset>
      )}
      {step === 1 && <>
        <p className="form-hint">A rough idea is fine. Choose the range and timing that fit your plans.</p>
        <fieldset className="scope-group">
          <legend>Project</legend>
          <ProjectPicker value={d.project} select={v=>update('project',v)} invalid={!!issues.project} />
          {error('project')}
        </fieldset>
        {chips('budget','Budget',budgets)}
        {chips('launch','Launch',launches)}
      </>}
      {step === 2 && <>
        <p className="form-hint">So I know who to reply to. You can leave optional fields blank.</p>
        <div className="pair">{field('name','Name')}{field('email','Email')}</div>
        <div className="pair">{field('country','Location')}{field('website','Current website')}</div>
        {field('brief','What’s prompting the project?')}
      </>}
      {step === 3 && (
        <>
          <div className="review">
            {review(d).map((section, i) => (
              <section key={i}>
                <div className="flex">
                  <h3>{steps[i]}</h3>
                  <button
                    type="button"
                    onClick={() => {if(i!==step) go(i)}}
                    className="uline"
                    aria-label={'Edit ' + steps[i]}
                  >
                    Edit
                  </button>
                </div>
                {section.map(([l, v]) => (
                  <p key={l}>
                    <b>{l}</b> {v}
                  </p>
                ))}
              </section>
            ))}
          </div>
          <p className="review-note">
            I use these details only to reply to your enquiry. See the{' '}
            <Link className="uline" to="/privacy">
              privacy policy
            </Link>
            .{' '}
            <button type="button" className="uline" onClick={copy}>
              Copy brief
            </button>
          </p>
          {status && <p role="status" className={'form-status ' + statusTone}>{status}</p>}
          {status.startsWith('Select') && (
            <textarea aria-label="Project brief to copy" readOnly rows={8} value={text} />
          )}
        </>
      )}
      </div>
      <div className="formEnd flex">
        {step > 0 && (
          <button type="button" className="back-step" onClick={() => go(step - 1)} disabled={sending}>
            <Disc /> Back
          </button>
        )}
        <span className="mono">Step {step + 1} of 4</span>
        {step !== 3 ? (
          <button type="submit" className="pill">
            Continue
            <Disc />
          </button>
        ) : (
          <button type="submit" className="pill accent" disabled={sending}>
            {sending ? 'Sending…' : 'Send enquiry'}
            <Disc />
          </button>
        )}
      </div>
    </form>
  )
}
const nextSteps = [
  ['Review the brief', 'Check the scope, timing and contact details. You can still edit each answer.'],
  ['Share it with me', 'Send the brief straight from the review step, or copy it to share by email.'],
  ['Agree on a first step', 'We can discuss the main user flow, the screens you need and where to begin.'],
]

function NextTimeline() {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0.58)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) {
      setProgress(0.58)
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const start = innerHeight * 0.82
      const end = innerHeight * 0.34
      const raw = (start - rect.top) / Math.max(1, rect.height + start - end - 60)
      const clamped = Math.max(0.08, Math.min(1, raw))
      setProgress(clamped)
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
  }, [])

  return (
    <div
      ref={ref}
      className="next-timeline"
      style={{ '--tl-progress': progress.toFixed(3) } as React.CSSProperties}
    >
      <span className="tl-rail" aria-hidden="true">
        <span className="tl-fill" />
      </span>
      {nextSteps.map(([name, description], i) => {
        const threshold = i === 0 ? 0 : i === 1 ? 0.36 : 0.72
        const reached = progress >= threshold
        return (
          <article key={name} className={reached ? 'reached' : ''}>
            <span className="tl-node" aria-hidden="true" />
            <div>
              <h3>{name}</h3>
              <p>{description}</p>
            </div>
          </article>
        )
      })}
    </div>
  )
}

export function Contact() {
  const [submitted, setSubmitted] = useState<Draft | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (submitted) {
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      headingRef.current?.focus({ preventScroll: true })
    }
  }, [submitted])

  if (submitted) {
    const rawFirst = submitted.name.trim().split(/\s+/)[0] || submitted.name.trim()
    const firstName = rawFirst ? rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1) : 'friend'
    return (
      <div className="wrap inner thanks-page">
        <div className="thanks-grid">
          <div className="thanks-copy">
            <h1 ref={headingRef} tabIndex={-1}>
              Thank you,
              <br />
              {firstName}
              <span className="thanks-dot">.</span>
            </h1>
            <p className="thanks-sub">Here is what happens once your enquiry reaches me.</p>

            <dl className="thanks-rows">
              <div>
                <dt className="mono">Services</dt>
                <dd>{submitted.services.join(', ')}</dd>
              </div>
              <div>
                <dt className="mono">Project</dt>
                <dd>{submitted.project}</dd>
              </div>
              <div>
                <dt className="mono">Launch</dt>
                <dd>{submitted.launch}</dd>
              </div>
            </dl>

            <div className="thanks-steps">
              <div>
                <span className="mono">Within one working day</span>
                <b>A reply from me</b>
              </div>
              <div>
                <span className="mono">The same week</span>
                <b>A short call</b>
              </div>
              <div>
                <span className="mono">After the call</span>
                <b>A written quote</b>
              </div>
            </div>

            <div className="thanks-actions">
              <Pill to="/works">See recent work</Pill>
              <Link className="uline" to="/about">About me</Link>
              <Link className="uline" to="/">Back to home</Link>
              <button
                type="button"
                className="uline thanks-reset"
                onClick={() => setSubmitted(null)}
              >
                Send another
              </button>
            </div>
          </div>

          <div className="thanks-photo">
            <img
              src={asset('portfolio/thanks-pattern.jpg')}
              alt="Abstract architectural wave pattern in charcoal, warm cream, and vermilion orange"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="wrap inner">
      <div className="contact">
        <div>
          <h1>Tell me about the project</h1>
          <p>Four short steps to put your ideas into a brief. You can review every detail before you share it.</p>
          <div className="contact-details">
            <span className="mono">Get in touch</span>
            {profile.email ? (
              <a
                className="contact-email"
                href={'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(profile.email)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Aman Mishra</span>
                <span className="emailArrow" aria-hidden="true">↗</span>
                <span className="sr"> (email Aman Mishra in Gmail, opens in a new tab)</span>
              </a>
            ) : (
              <Out href={profile.behance} style="contact-profile">Aman on Behance</Out>
            )}
            <div>
              <div><span className="mono">Where</span><LiveClock /></div>
              <div><span className="mono">Focus</span>UI/UX design and frontend development</div>
            </div>
          </div>
        </div>
        <div>
          <Enquiry onSent={(draft) => setSubmitted(draft)} />

        </div>
      </div>
      <section className="section after-form">
        <img loading="lazy" src={asset(profile.about)} alt="Aman Mishra" />
        <div>
          <h2 data-rise>What happens next</h2>
          <NextTimeline />
        </div>
      </section>
    </div>
  )
}
