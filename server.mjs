/**
 * Local combined server: static public/ + /api/vote + /api/join + /api/missed-call + /api/guide.
 * Production uses Vercel api/*.js. Never bind 8000.
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const pub = path.join(root, 'public')
const PORT = Number(process.env.PORT || 8080)

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.geojson': 'application/geo+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg'
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers)
  res.end(body)
}

function json(res, status, data) {
  send(res, status, JSON.stringify(data), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
}

function adaptRes(res) {
  if (typeof res.status !== 'function') {
    res.status = code => {
      res.statusCode = code
      return res
    }
  }
  if (typeof res.json !== 'function') {
    res.json = data => json(res, res.statusCode || 200, data)
  }
  return res
}

async function readBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw) return {}
  return JSON.parse(raw)
}

function wrap(req, pathname) {
  const wrapped = {
    method: req.method,
    headers: req.headers,
    socket: req.socket,
    url: pathname + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''),
    body: undefined
  }
  wrapped.load = async () => {
    try { wrapped.body = await readBody(req); return true }
    catch { wrapped.body = null; return false }
  }
  return wrapped
}

const voteMod = await import(pathToFileURL(path.join(root, 'api', 'vote.js')).href)
const joinMod = await import(pathToFileURL(path.join(root, 'api', 'join.js')).href)
const missedMod = await import(pathToFileURL(path.join(root, 'api', 'missed-call.js')).href)
let guideMod
try {
  guideMod = await import(pathToFileURL(path.join(root, 'api', 'guide.js')).href)
} catch {
  guideMod = null
}

const server = http.createServer(async (req, res) => {
  const host = req.headers.host || 'localhost:' + PORT
  let url
  try { url = new URL(req.url, 'http://' + host) }
  catch { return send(res, 400, 'bad url'); }

  try {
  if (url.pathname === '/api/vote') {
    const wrapped = wrap(req, url.pathname)
    if (req.method === 'POST' && !(await wrapped.load())) return json(res, 400, { error: 'json' })
    return voteMod.default(wrapped, adaptRes(res))
  }
  if (url.pathname === '/api/join') {
    const wrapped = wrap(req, url.pathname)
    if (req.method === 'POST' && !(await wrapped.load())) return json(res, 400, { error: 'json' })
    return joinMod.default(wrapped, adaptRes(res))
  }
  if (url.pathname === '/api/missed-call') {
    const wrapped = wrap(req, url.pathname)
    if (req.method === 'POST' && !(await wrapped.load())) return json(res, 400, { error: 'json' })
    return missedMod.default(wrapped, adaptRes(res))
  }
  if (url.pathname === '/api/guide' && guideMod) {
    const wrapped = wrap(req, url.pathname)
    if (req.method === 'POST' && !(await wrapped.load())) return json(res, 400, { error: 'json' })
    return guideMod.default(wrapped, adaptRes(res))
  }
  } catch {
    if (!res.headersSent) return json(res, 500, { error: 'server' })
    return
  }

  let file = decodeURIComponent(url.pathname)
  if (file === '/') file = '/index.html'
  const target = path.normalize(path.join(pub, file))
  if (!target.startsWith(pub)) return send(res, 403, 'forbidden')
  fs.stat(target, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'not found')
    const type = mime[path.extname(target).toLowerCase()] || 'application/octet-stream'
    const isHtml = path.extname(target).toLowerCase() === '.html'
    const cache = isHtml ? 'no-store' : 'public, max-age=0'
    const range = req.headers.range
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range)
      if (!match) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + st.size })
        return res.end()
      }
      let start = match[1] ? Number(match[1]) : 0
      let end = match[2] ? Number(match[2]) : st.size - 1
      if (!match[1] && match[2]) {
        start = Math.max(st.size - Number(match[2]), 0)
        end = st.size - 1
      }
      if (start >= st.size || end >= st.size || start > end) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + st.size })
        return res.end()
      }
      res.writeHead(206, {
        'Content-Type': type,
        'Cache-Control': cache,
        'Accept-Ranges': 'bytes',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + st.size,
        'Content-Length': end - start + 1
      })
      fs.createReadStream(target, { start, end }).pipe(res)
      return
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': cache,
      'Accept-Ranges': 'bytes',
      'Content-Length': st.size
    })
    fs.createReadStream(target).pipe(res)
  })
})

server.listen(PORT, '0.0.0.0', () => {
  console.log('Bundelkhand live http://localhost:' + PORT)
})
