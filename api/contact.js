// Vercel Serverless Function: POST /api/contact
// Configure ONE of these email providers in Vercel Project Settings -> Environment Variables:
//   Option A (Resend - recommended): RESEND_API_KEY + CONTACT_TO_EMAIL (+ optional RESEND_FROM_EMAIL)
//   Option B (Web3Forms):            WEB3FORMS_ACCESS_KEY
//   Option C (Formspree):            FORMSPREE_ENDPOINT

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function clean(value, max = 1200) {
  return String(value ?? '').trim().slice(0, max)
}

function buildPlainText(payload) {
  const lines = [
    'New portfolio project enquiry',
    '------------------------------',
    `Services: ${payload.services.join(', ')}`,
    `Project:  ${payload.project}`,
    `Budget:   ${payload.budget}`,
    `Launch:   ${payload.launch}`,
    '',
    `Name:     ${payload.name}`,
    `Email:    ${payload.email}`,
  ]
  if (payload.country) lines.push(`Location: ${payload.country}`)
  if (payload.website) lines.push(`Website:  ${payload.website}`)
  if (payload.brief) {
    lines.push('', 'Brief:', payload.brief)
  }
  return lines.join('\n')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body' })
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'Invalid request payload' })
  }

  // Honeypot anti-spam trap: silently succeed for bots.
  if (clean(body.company, 100)) {
    return res.status(200).json({ ok: true })
  }

  const services = Array.isArray(body.services)
    ? body.services.map((s) => clean(s, 80)).filter(Boolean)
    : []
  const payload = {
    services,
    project: clean(body.project, 120),
    budget: clean(body.budget, 120),
    launch: clean(body.launch, 120),
    name: clean(body.name, 120),
    email: clean(body.email, 180),
    country: clean(body.country, 120),
    website: clean(body.website, 240),
    brief: clean(body.brief, 2000),
  }

  if (!payload.services.length) {
    return res.status(400).json({ ok: false, error: 'Please choose at least one service.' })
  }
  if (!payload.project || !payload.budget || !payload.launch) {
    return res.status(400).json({ ok: false, error: 'Please complete project scope, budget, and timing.' })
  }
  if (!payload.name || !EMAIL_RE.test(payload.email)) {
    return res.status(400).json({ ok: false, error: 'Please enter your name and a valid email address.' })
  }

  const subject = `Project enquiry from ${payload.name} (${payload.project})`
  const text = buildPlainText(payload)

  try {
    // Option A: Resend
    if (process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
      const from = process.env.RESEND_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [process.env.CONTACT_TO_EMAIL],
          reply_to: payload.email,
          subject,
          text,
        }),
      })
      if (!response.ok) {
        const errText = await response.text().catch(() => '')
        console.error('Resend error:', response.status, errText)
        return res.status(502).json({ ok: false, error: 'Email delivery failed. Please try copying the brief.' })
      }
      return res.status(200).json({ ok: true, provider: 'resend' })
    }

    // Option B: Web3Forms
    // Web3Forms free tier often blocks serverless datacenter IPs via Cloudflare.
    // Try server-side first; if blocked, return a client-side fallback payload so
    // the visitor's real browser can submit directly to api.web3forms.com.
    if (process.env.WEB3FORMS_ACCESS_KEY) {
      const origin = req.headers.origin || ''
      const clientPayload = {
        access_key: process.env.WEB3FORMS_ACCESS_KEY,
        subject,
        from_name: payload.name,
        email: payload.email,
        replyto: payload.email,
        message: text,
      }
      let status = 0
      let rawText = ''
      let data = {}
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'User-Agent': req.headers['user-agent'] || 'Mozilla/5.0',
            ...(origin ? { Origin: origin, Referer: origin + '/contact' } : {}),
          },
          body: JSON.stringify(clientPayload),
        })
        status = response.status
        rawText = await response.text().catch(() => '')
        try {
          data = JSON.parse(rawText)
        } catch {}
        if (response.ok && data.success === true) {
          return res.status(200).json({ ok: true, provider: 'web3forms' })
        }
      } catch (err) {
        console.error('Web3Forms network error:', err)
      }
      console.error('Web3Forms server-side fallback:', status, data?.message || rawText.slice(0, 140))
      return res.status(200).json({
        ok: false,
        fallback: 'web3forms_client',
        clientPayload,
        error: data?.message || 'Retrying delivery from browser.',
      })
    }

    // Option C: Formspree endpoint
    if (process.env.FORMSPREE_ENDPOINT) {
      const response = await fetch(process.env.FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: subject,
          ...payload,
          services: payload.services.join(', '),
        }),
      })
      if (!response.ok) {
        console.error('Formspree error:', response.status)
        return res.status(502).json({ ok: false, error: 'Email delivery failed. Please try copying the brief.' })
      }
      return res.status(200).json({ ok: true, provider: 'formspree' })
    }

    return res.status(503).json({
      ok: false,
      code: 'NOT_CONFIGURED',
      error: 'Email service is not configured yet. Add a provider key in Vercel Environment Variables.',
    })
  } catch (err) {
    console.error('Contact API error:', err)
    return res.status(500).json({ ok: false, error: 'Could not send enquiry right now. Please try again.' })
  }
}
