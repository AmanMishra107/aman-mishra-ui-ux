// Vercel Serverless Function: POST /api/contact
// Configure ONE of these email providers in Vercel Project Settings -> Environment Variables:
//   Option A (Resend - recommended): RESEND_API_KEY + CONTACT_TO_EMAIL (+ optional RESEND_FROM_EMAIL)
//   Option B (Web3Forms):            WEB3FORMS_ACCESS_KEY
//   Option C (Formspree):            FORMSPREE_ENDPOINT

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 5
const MAX_BODY_BYTES = 32 * 1024
const FETCH_TIMEOUT_MS = 8000
const rateBuckets = new Map()

// Strip ASCII control characters (including CR/LF) to prevent header injection.
function cleanLine(value, max = 180) {
  return String(value ?? '')
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .trim()
    .slice(0, max)
}

// Allow safe line breaks in multiline brief while stripping other control chars.
function cleanMultiline(value, max = 2000) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max)
}

// Accept only empty, http(s) URLs, or bare domain strings (reject javascript:, data:, etc.).
function cleanWebsite(value, max = 240) {
  const s = cleanLine(value, max)
  if (!s) return ''
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^https?:\/\//i.test(s)) return ''
  return s
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().slice(0, 64)
  }
  return String(req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown').slice(0, 64)
}

function isRateLimited(ip) {
  const now = Date.now()
  // Prune stale buckets occasionally to keep memory bounded.
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets) {
      if (now - v.start > RATE_WINDOW_MS) rateBuckets.delete(k)
    }
  }
  const entry = rateBuckets.get(ip)
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 })
    return false
  }
  entry.count += 1
  return entry.count > RATE_MAX
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true // Same-origin curl/server or browsers omitting Origin
  let originHost = ''
  try {
    originHost = new URL(origin).host.toLowerCase()
  } catch {
    return false
  }
  const host = String(req.headers.host || '').toLowerCase()
  if (host && originHost === host) return true
  // Allow Vercel preview/production deployments of this project and local dev.
  if (/^aman-mishra-ui-ux(-[a-z0-9-]+)?\.vercel\.app$/.test(originHost)) return true
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(originHost)) return true
  return false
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
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store, max-age=0')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ ok: false, error: 'Forbidden origin' })
  }

  const contentType = String(req.headers['content-type'] || '')
  if (contentType && !contentType.toLowerCase().includes('application/json')) {
    return res.status(415).json({ ok: false, error: 'Unsupported media type' })
  }

  const contentLength = Number(req.headers['content-length'] || 0)
  if (contentLength > MAX_BODY_BYTES) {
    return res.status(413).json({ ok: false, error: 'Request payload too large' })
  }

  if (isRateLimited(getClientIp(req))) {
    res.setHeader('Retry-After', String(Math.ceil(RATE_WINDOW_MS / 1000)))
    return res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' })
  }

  let body = req.body
  if (typeof body === 'string') {
    if (body.length > MAX_BODY_BYTES) {
      return res.status(413).json({ ok: false, error: 'Request payload too large' })
    }
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body' })
    }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ ok: false, error: 'Invalid request payload' })
  }

  // Honeypot anti-spam trap: silently succeed for bots.
  if (cleanLine(body.company, 100)) {
    return res.status(200).json({ ok: true })
  }

  const services = Array.isArray(body.services)
    ? body.services.slice(0, 10).map((s) => cleanLine(s, 80)).filter(Boolean)
    : []
  const payload = {
    services,
    project: cleanLine(body.project, 120),
    budget: cleanLine(body.budget, 120),
    launch: cleanLine(body.launch, 120),
    name: cleanLine(body.name, 120),
    email: cleanLine(body.email, 180),
    country: cleanLine(body.country, 120),
    website: cleanWebsite(body.website, 240),
    brief: cleanMultiline(body.brief, 2000),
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
    // Option A: Resend (recommended — keeps API keys 100% server-side)
    if (process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
      const from = process.env.RESEND_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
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
        console.error('Resend error status:', response.status)
        return res.status(502).json({ ok: false, error: 'Email delivery failed. Please try copying the brief.' })
      }
      return res.status(200).json({ ok: true, provider: 'resend' })
    }

    // Option B: Web3Forms (note: Web3Forms keys are public client-side keys by design)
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
      let data = {}
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'User-Agent': cleanLine(req.headers['user-agent'] || 'Mozilla/5.0', 200),
            ...(origin ? { Origin: origin, Referer: origin + '/contact' } : {}),
          },
          body: JSON.stringify(clientPayload),
        })
        status = response.status
        const rawText = await response.text().catch(() => '')
        try {
          data = JSON.parse(rawText)
        } catch {}
        if (response.ok && data.success === true) {
          return res.status(200).json({ ok: true, provider: 'web3forms' })
        }
      } catch (err) {
        console.error('Web3Forms network error:', err?.name || 'Error')
      }
      console.error('Web3Forms server-side fallback status:', status)
      return res.status(200).json({
        ok: false,
        fallback: 'web3forms_client',
        clientPayload,
        error: 'Retrying delivery from browser.',
      })
    }

    // Option C: Formspree endpoint
    if (process.env.FORMSPREE_ENDPOINT) {
      let endpoint = null
      try {
        const u = new URL(process.env.FORMSPREE_ENDPOINT)
        if (u.protocol === 'https:') endpoint = u.toString()
      } catch {}
      if (!endpoint) {
        return res.status(503).json({ ok: false, error: 'Email service endpoint is invalid.' })
      }
      const response = await fetch(endpoint, {
        method: 'POST',
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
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
        console.error('Formspree error status:', response.status)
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
    console.error('Contact API error:', err?.name || 'Error')
    return res.status(500).json({ ok: false, error: 'Could not send enquiry right now. Please try again.' })
  }
}
