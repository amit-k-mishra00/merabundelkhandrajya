/**
 * Movement registration — local JSON file, in-memory on Vercel (no paid store).
 * Never expose PII in GET; POST returns only { ok, already? }.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const FILE = process.env.JOIN_FILE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'join.json')
const memory = []
const rateBuckets = new Map()

const SUPPORTER_PREFS = new Set(['general', 'volunteer', 'event', 'suggestions', 'digital', 'share', 'poster', 'meeting', 'youth'])
const VOLUNTEER_INTEREST = new Set(['digital', 'event', 'awareness', 'documentation', 'community', 'other'])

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
  if (typeof res.status === 'function') return res.status(status).json(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  res.end(JSON.stringify(data))
}

function take(key, limit) {
  const now = Date.now()
  let bucket = rateBuckets.get(key)
  if (!bucket || now - bucket.start > 60000) {
    bucket = { start: now, count: 0 }
    rateBuckets.set(key, bucket)
  }
  return ++bucket.count <= limit
}

function normalizeMobile(raw) {
  let digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  if (!/^[6-9]\d{9}$/.test(digits)) return null
  return digits
}

function mobileHash(mobile) {
  return createHash('sha256').update('bjp-join|' + mobile).digest('hex').slice(0, 24)
}

function clientIp(req) {
  return String((req.headers || {})['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim()
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' })

  const ip = clientIp(req)
  if (!take('join:' + ip, 8) || !take('join:all', 80)) {
    if (typeof res.setHeader === 'function') res.setHeader('Retry-After', '60')
    return json(res, 429, { error: 'rate_limit' })
  }

  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  if (!body || typeof body !== 'object') body = {}

  const honeypot = String(body.website || body._hp || '').trim()
  if (honeypot) return json(res, 200, { ok: true })

  const name = String(body.name || '').trim().slice(0, 80)
  if (!name || name.length < 2) return json(res, 400, { error: 'name' })

  const consent = body.consent === true || body.consent === '1' || body.consent === 'on'
  const kind = String(body.kind || body.type || '').trim() || 'legacy'

  const district = String(body.district || '').trim().slice(0, 40)
  const city = String(body.city || body.locality || '').trim().slice(0, 80)
  const email = String(body.email || '').trim().slice(0, 120)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'email' })

  const mobileRaw = body.mobile ?? body.contact ?? body.tel ?? ''
  const mobile = normalizeMobile(mobileRaw)

  let role = String(body.role || body.preference || 'share').slice(0, 40)
  let interest = String(body.interest || body.area || '').slice(0, 40)
  const availableTime = String(body.availableTime || body.time || '').trim().slice(0, 120)
  const preferredMethod = String(body.preferredMethod || body.method || '').trim().slice(0, 80)

  if (kind === 'supporter') {
    if (!consent) return json(res, 400, { error: 'consent' })
    if (!mobile) return json(res, 400, { error: 'mobile' })
    if (!SUPPORTER_PREFS.has(role)) role = 'general'
  } else if (kind === 'volunteer') {
    if (!consent) return json(res, 400, { error: 'consent' })
    if (!mobile) return json(res, 400, { error: 'mobile' })
    if (!VOLUNTEER_INTEREST.has(interest)) return json(res, 400, { error: 'interest' })
    role = 'volunteer:' + interest
  } else {
    const contact = String(body.contact || '').trim().slice(0, 40)
    const rows = load()
    rows.push({
      kind: 'legacy',
      name,
      district,
      role,
      contact: contact || undefined,
      at: new Date().toISOString()
    })
    save(rows)
    return json(res, 200, { ok: true, count: rows.length })
  }

  const mHash = mobileHash(mobile)
  const rows = load()
  const dup = rows.some(r => r.mobileHash === mHash && r.kind === kind)
  if (dup) return json(res, 200, { ok: true, already: true })

  const row = {
    kind,
    name,
    district: district || undefined,
    city: city || undefined,
    role,
    interest: kind === 'volunteer' ? interest : undefined,
    preference: kind === 'supporter' ? role : undefined,
    availableTime: kind === 'volunteer' ? (availableTime || undefined) : undefined,
    preferredMethod: kind === 'volunteer' ? (preferredMethod || undefined) : undefined,
    email: email || undefined,
    mobileHash: mHash,
    contactLast4: mobile.slice(-4),
    consent: true,
    at: new Date().toISOString()
  }
  rows.push(row)
  save(rows)
  return json(res, 200, { ok: true, count: rows.length })
}