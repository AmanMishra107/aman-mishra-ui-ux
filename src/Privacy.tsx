import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { profile, two } from './data'
import { Disc } from './ui'

type PolicySection = {
  id: string
  title: string
  short: string
  body: React.ReactNode
}

const mailHref =
  'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(profile.email)

const EmailLink = () => (
  <a
    className="uline"
    href={mailHref}
    target="_blank"
    rel="noopener noreferrer"
  >
    {profile.email}
  </a>
)

const privacySections: PolicySection[] = [
  {
    id: 'who-i-am',
    title: 'Who I am',
    short: 'Aman Mishra, a UI/UX designer and frontend developer, is responsible for your information.',
    body: (
      <>
        This website belongs to Aman Mishra, a UI/UX designer and frontend developer based in India.
        I am responsible for the personal information described in this policy. Questions about it
        can be sent to <EmailLink />.
      </>
    ),
  },
  {
    id: 'what-i-collect',
    title: 'What I collect',
    short: 'Only the details you choose to send through the enquiry form.',
    body: (
      <>
        When you submit the contact form, I receive the services you selected, your project type,
        budget range, launch timing, your name, email address, and any optional location, website,
        or brief you decide to share. I do not run advertising trackers or collect unnecessary
        personal profiles.
      </>
    ),
  },
  {
    id: 'how-i-use-it',
    title: 'How I use it',
    short: 'Strictly to understand your project and reply to your enquiry.',
    body: (
      <>
        I read every enquiry myself and use your details only to respond, discuss scope, or prepare
        a project proposal if we decide to work together. I never add you to marketing mailing lists
        without asking.
      </>
    ),
  },
  {
    id: 'who-i-share-it-with',
    title: 'Who I share it with',
    short: 'Never sold. Processed only by the services needed to run this site and deliver email.',
    body: (
      <>
        This site is hosted on Vercel, and enquiry form submissions are delivered to my inbox via
        the configured email delivery service. I never sell, rent, or trade your personal
        information with third parties or advertisers.
      </>
    ),
  },
  {
    id: 'your-browser',
    title: 'Your browser',
    short: 'No tracking cookies. Only brief session storage on your device.',
    body: (
      <>
        This portfolio uses no advertising or analytics cookies. Your browser’s session storage is
        used briefly to remember intro playback, scroll position when returning from a case study,
        and confirmation summary details. It stays on your device and clears when you close the tab.
      </>
    ),
  },
  {
    id: 'how-long-i-keep-it',
    title: 'How long I keep it',
    short: 'Only as long as I need it.',
    body: (
      <>
        Enquiries that do not become projects are deleted within a year. Project communication and
        necessary records are kept only for as long as needed to deliver the work or meet legal
        requirements, then deleted.
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    short: 'Ask to see, correct or delete your information at any time.',
    body: (
      <>
        You can ask for a copy of the information I hold about you, ask me to correct or delete it,
        or withdraw your request at any time. Email <EmailLink /> and I will reply promptly.
      </>
    ),
  },
]

const termsSections: PolicySection[] = [
  {
    id: 'overview',
    title: 'Overview',
    short: 'These terms cover browsing this portfolio and starting a project conversation.',
    body: (
      <>
        By using this website you agree to use it lawfully and respectfully. Sending a project
        enquiry starts a conversation — it does not create a binding contract or payment obligation
        until both sides agree on written scope and terms.
      </>
    ),
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual property',
    short: 'All case studies, mockups, visuals and code on this site belong to Aman Mishra.',
    body: (
      <>
        Unless credited otherwise, the designs, case study presentations, illustrations, copy, and
        source code displayed in this portfolio are owned by Aman Mishra. Please do not copy,
        redistribute, or republish them as your own without written permission.
      </>
    ),
  },
  {
    id: 'external-links',
    title: 'External links',
    short: 'Links to Figma, Behance, GitHub, LinkedIn or Instagram follow their own terms.',
    body: (
      <>
        This portfolio links to external platforms such as Figma, Behance, GitHub, LinkedIn,
        Instagram, and live demo sites. I am not responsible for the availability, content, or
        privacy practices of those external services.
      </>
    ),
  },
  {
    id: 'accuracy',
    title: 'Concept work & availability',
    short: 'Some projects are design concepts created to demonstrate craft and interaction.',
    body: (
      <>
        Several showcased pieces are independent design concepts and interactive prototypes.
        Project timelines, availability, and quotes are confirmed individually by email after
        reviewing your brief.
      </>
    ),
  },
  {
    id: 'contact-terms',
    title: 'Questions',
    short: 'Reach out directly if anything here is unclear.',
    body: (
      <>
        If you have questions about these terms or want permission to reference any project, email{' '}
        <EmailLink />.
      </>
    ),
  },
]

export function Privacy() {
  const { hash } = useLocation()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'privacy' | 'terms'>(hash === '#terms' ? 'terms' : 'privacy')
  useEffect(() => {
    setTab(hash === '#terms' ? 'terms' : 'privacy')
  }, [hash])
  const sections = tab === 'privacy' ? privacySections : termsSections
  const [active, setActive] = useState(sections[0].id)

  useEffect(() => {
    setActive(sections[0].id)
  }, [tab, sections])

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)
        if (hit) setActive(hit.target.id)
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [sections])

  return (
    <div className="wrap inner legal-page">
      <div className="legal-topbar">
        <div className="legal-topbar-left">
          <button
            type="button"
            className="legal-back"
            onClick={() => {
              if (window.history.length > 1) navigate(-1)
              else navigate('/')
            }}
          >
            <Disc />
            Back
          </button>
          <div className="legal-switch" role="tablist" aria-label="Legal document">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'privacy'}
            className={tab === 'privacy' ? 'active' : ''}
            onClick={() => setTab('privacy')}
          >
            Privacy
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'terms'}
            className={tab === 'terms' ? 'active' : ''}
            onClick={() => setTab('terms')}
          >
            Terms
          </button>
        </div>
        </div>
        <span className="mono legal-updated">Last updated December 2026</span>
      </div>

      <header className="legal-head">
        <h1>{tab === 'privacy' ? 'Privacy policy' : 'Terms of use'}</h1>
        <p>
          {tab === 'privacy'
            ? 'How I collect, use and protect personal information when you visit this website or get in touch. I keep it to what I need, I never sell it, and you can ask me about it at any time.'
            : 'Simple, plain-language terms covering how this portfolio works, concept showcase ownership, and starting a project together.'}
        </p>
      </header>

      <div className="legal-layout">
        <aside className="legal-toc" aria-label="On this page">
          <span className="mono legal-toc-title">On this page</span>
          <nav>
            {sections.map((s, i) => (
              <a
                key={s.id}
                href={'#' + s.id}
                className={active === s.id ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault()
                  setActive(s.id)
                  document.getElementById(s.id)?.scrollIntoView({
                    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? 'instant'
                      : 'smooth',
                    block: 'start',
                  })
                }}
              >
                <span className="mono">{two(i + 1)}</span>
                {s.title}
              </a>
            ))}
          </nav>
          <div className="legal-contact">
            <span>Questions? Email</span>
            <a href={mailHref} target="_blank" rel="noopener noreferrer">
              {profile.email}
            </a>
          </div>
        </aside>

        <div className="legal-sections">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="legal-block">
              <span className="mono legal-num">{two(i + 1)}</span>
              <div>
                <h2>{s.title}</h2>
                <div className="legal-short">
                  <span className="mono">In short</span>
                  <p>{s.short}</p>
                </div>
                <p className="legal-body">{s.body}</p>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
