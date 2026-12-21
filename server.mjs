// Preview the included production build with stock Node.js.
import { createServer } from 'node:http'
import { realpath, readFile } from 'node:fs/promises'
import { resolve, sep, extname } from 'node:path'
const base = await realpath(new URL('./dist/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
}
const arg = (key) => {
  const pos = process.argv.indexOf(key)
  return pos > 0 ? process.argv[pos + 1] : undefined
}
const host = arg('--host') || '127.0.0.1',
  port = Number(arg('--port') || process.env.PORT || 5173)
const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (path.includes('\0')) return res.writeHead(400).end()
    const route = !extname(path)
    let file = resolve(base, '.' + path + (route ? '/index.html' : ''))
    if (!file.startsWith(base + sep)) return res.writeHead(404).end()
    let status = 200
    try {
      file = await realpath(file)
    } catch {
      if (!route) throw Error()
      file = resolve(base, '404.html')
      status = 404
    }
    const type = types[extname(file)]
    if (!file.startsWith(base + sep) || !type) throw Error()
    const body = await readFile(file)
    res.writeHead(status, {
      'Content-Type': type,
      'Content-Length': body.length,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cache-Control': 'no-cache',
    })
    res.end(req.method === 'HEAD' ? undefined : body)
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(port, host, () => console.log('Open http://' + host + ':' + port + '/'))
