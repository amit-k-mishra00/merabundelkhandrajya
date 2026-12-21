/**
 * Missed-call support capture for Bundelkhand campaign contact.
 *
 * Paths:
 * A) Website confirm — POST { phone, source:'missed-call'|'confirm', name? }
 * B) Provider webhook (Exotel / Knowlarity / Twilio) — POST caller number when
 *    they buy a virtual number. Set env:
 *      MISSED_CALL_NUMBER          display/dial number (also public/settings.js)
 *      MISSED_CALL_WEBHOOK_SECRET  shared secret for provider → this endpoint
 *      MISSED_CALL_FILE            optional path override for JSON store
 *
 * Provider payload keys accepted: CallFrom, From, CallerId, caller_id, phone, mobile.
 * Auth: header x-missed-call-secret, or ?secret=, or body.secret.
 *
 * Never returns the phone list publicly — GET only exposes a count.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = process.env.MISSED_CALL_FILE
  || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'missed-calls.json')
const SECRET = String(process.env.MISSED_CALL_WEBHOOK_SECRET || '').trim()
const memory = []

function canWrite() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true })
    fs.accessSync(path.dirname(FILE), fs.constants.W_OK)
    return true
  } catch {
    return false
  }
}

const persist = canWrite()

function load() {
  if (!persist) return memory
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'))
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function save(rows) {
  memory.length = 0
  memory.push(...rows)
  if (!persist) return
  const tmp = FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2))
  fs.renameSync(tmp, FILE)
}

function json(res, status, data) {
  if (!res.headersSent) {
    res.setHeader?.('Content-Type', 'application/json; charset=utf-8')
    res.setHeader?.('Cache-Control', 'no-store')
  }
  if (typeof res.status === 'function') return res.status(status).json(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  res.end(JSON.stringify(data))
}

/** Digits only; accept 10-digit 6–9, or 91 + 10 digits. */
export function normalizeIndianMobile(raw) {
  let d = String(raw || '').replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  if (/^[6-9]\d{9}$/.test(d)) return d
  return null
}

function extractCaller(body) {
  if (!body || typeof body !== 'object') return ''
  const keys = ['CallFrom', 'From', 'CallerId', 'caller_id', 'callerId', 'phone', 'mobile', 'Mobile', 'msisdn']
  for (const k of keys) {
    if (body[k] != null && String(body[k]).trim()) return String(body[k]).trim()
  }
  return ''
}

function authorizedWebhook(req, body) {
  if (!SECRET) return false
  const headers = req.headers || {}
  const header = String(headers['x-missed-call-secret'] || headers['x-webhook-secret'] || '').trim()
  const q = String(req.url || '')
  const fromQuery = q.includes('secret=') ? decodeURIComponent((q.split('secret=')[1] || '').split('&')[0]) : ''
  const fromBody = body && typeof body === 'object' ? String(body.secret || '').trim() : ''
  return header === SECRET || fromQuery === SECRET || fromBody === SECRET
}

function appendSupport(phone, meta) {
  const rows = load()
  const existing = rows.find(r => r.phone === phone)
  if (existing) {
    return { already: true, count: rows.length }
  }
  rows.push({
    phone,
    source: meta.source || 'missed-call',
    name: meta.name || undefined,
    at: new Date().toISOString(),
    via: meta.via || 'web'
  })
  save(rows)
  return { already: false, count: rows.length }
}

export default async function handler(req, res) {
  res.setHeader?.('Cache-Control', 'no-store')
  if (req.method === 'GET') {
    const rows = load()
    return json(res, 200, {
      count: rows.length,
      persist,
      note: 'Phone numbers are not listed publicly. Campaign-only store.'
    })
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'method' })

  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  if (!body || typeof body !== 'object') body = {}

  const isWebhook = authorizedWebhook(req, body)
  const rawPhone = isWebhook ? extractCaller(body) : String(body.phone || body.mobile || '').trim()
  const phone = normalizeIndianMobile(rawPhone)
  if (!phone) return json(res, 400, { error: 'phone', message: 'Valid Indian mobile (10 digits, starts 6–9) required' })

  // Web confirm path needs no secret; provider path must use secret when configured.
  // If someone posts webhook-shaped fields without secret, treat as confirm only when phone is explicit.
  if (!isWebhook && SECRET && extractCaller(body) && !body.phone && !body.mobile && (body.CallFrom || body.From)) {
    return json(res, 401, { error: 'unauthorized' })
  }

  const name = String(body.name || '').trim().slice(0, 60)
  const source = isWebhook ? 'provider-webhook' : (String(body.source || 'missed-call').slice(0, 40) || 'missed-call')
  const result = appendSupport(phone, {
    source,
    name: name || undefined,
    via: isWebhook ? 'webhook' : 'web-confirm'
  })

  return json(res, 200, {
    ok: true,
    already: result.already,
    count: result.count,
    // Never echo full phone list — only last-4 for confirmation UI
    phoneHint: 'xxxxxx' + phone.slice(-4)
  })
}
