/**
 * Campaign support + public opinion polls — NOT an Election Commission vote.
 * Local: persist to votes.json. Vercel: in-memory (resets on cold start; no paid KV).
 * Mobile is required for casting; never returned in public GET responses.
 * Legacy support: yes/support tally. Polls: pollId + choice from server catalog.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const SUPPORT_CHOICES = ['yes', 'support', 'no', 'later']
const FILE = process.env.VOTE_FILE || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'votes.json')
const memory = { yes: 0, no: 0, later: 0, voters: {}, polls: {} }

/** Server-defined poll catalog. Counts come only from storage, never fabricated. */
const POLL_CATALOG = {
  statehood: {
    id: 'statehood',
    category: 'featured',
    status: 'open',
    closesAt: '2027-12-31T23:59:59.000Z',
    question: {
      hi: 'क्या आप बुंदेलखंड राज्य निर्माण के पक्ष में हैं?',
      en: 'Do you support the formation of Bundelkhand state?'
    },
    options: [
      { id: 'yes', hi: 'हाँ — राज्य निर्माण का समर्थन', en: 'Yes — I support statehood' },
      { id: 'no', hi: 'नहीं', en: 'No' },
      { id: 'later', hi: 'कोई टिप्पणी नहीं', en: 'No comment' }
    ]
  },
  development: {
    id: 'development',
    category: 'development',
    status: 'open',
    closesAt: '2027-06-30T23:59:59.000Z',
    question: {
      hi: 'बुंदेलखंड के विकास में आपकी सबसे बड़ी प्राथमिकता क्या है?',
      en: 'What is your top development priority for Bundelkhand?'
    },
    options: [
      { id: 'water', hi: 'पानी और सिंचाई', en: 'Water and irrigation' },
      { id: 'jobs', hi: 'रोज़गार और पलायन रोकथाम', en: 'Jobs and stopping migration' },
      { id: 'roads', hi: 'सड़क और बुनियादी ढाँचा', en: 'Roads and infrastructure' },
      { id: 'health', hi: 'शिक्षा और स्वास्थ्य', en: 'Education and health' }
    ]
  },
  local: {
    id: 'local',
    category: 'local',
    status: 'open',
    closesAt: '2027-03-31T23:59:59.000Z',
    question: {
      hi: 'आपके गाँव/शहर में सबसे जरूरी सुधार कौन सा है?',
      en: 'Which local improvement is most needed in your area?'
    },
    options: [
      { id: 'drinking', hi: 'पेयजल', en: 'Drinking water' },
      { id: 'clinic', hi: 'स्वास्थ्य केंद्र', en: 'Health centre' },
      { id: 'school', hi: 'स्कूल / कॉलेज', en: 'School / college' },
      { id: 'market', hi: 'बाज़ार और आजीविका', en: 'Markets and livelihoods' }
    ]
  },
  archive_awareness: {
    id: 'archive_awareness',
    category: 'previous',
    status: 'closed',
    closesAt: '2025-12-31T23:59:59.000Z',
    question: {
      hi: 'क्या आपने बुंदेलखंड राज्य निर्माण अभियान के बारे में पहले सुना था?',
      en: 'Had you heard about the Bundelkhand statehood campaign before?'
    },
    options: [
      { id: 'yes', hi: 'हाँ', en: 'Yes' },
      { id: 'no', hi: 'नहीं', en: 'No' },
      { id: 'partial', hi: 'कुछ जानकारी थी', en: 'Some information' }
    ]
  }
}

const rateBuckets = new Map()

function take(key, limit) {
  const now = Date.now()
  let bucket = rateBuckets.get(key)
  if (!bucket || now - bucket.start > 60000) {
    bucket = { start: now, count: 0 }
    rateBuckets.set(key, bucket)
  }
  return ++bucket.count <= limit
}

function empty() {
  return { yes: 0, no: 0, later: 0, voters: {}, polls: {} }
}

function normalizeChoice(raw) {
  const choice = String(raw || '')
  if (choice === 'support') return 'yes'
  return choice
}

function publicCounts(store) {
  const total = store.yes | 0
  return {
    total,
    yes: total,
    no: store.no | 0,
    later: store.later | 0
  }
}

function normalizeMobile(raw) {
  let digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  if (!/^[6-9]\d{9}$/.test(digits)) return null
  return digits
}

function mobileHash(mobile) {
  return createHash('sha256').update('bjp-mobile|' + mobile).digest('hex').slice(0, 24)
}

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
    return {
      yes: raw.yes | 0,
      no: raw.no | 0,
      later: raw.later | 0,
      voters: raw.voters && typeof raw.voters === 'object' ? raw.voters : {},
      polls: raw.polls && typeof raw.polls === 'object' ? raw.polls : {}
    }
  } catch {
    return empty()
  }
}

function save(store) {
  Object.assign(memory, store)
  if (!persist) return
  const tmp = FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(store))
  fs.renameSync(tmp, FILE)
}

function clientKey(req) {
  const headers = req.headers || {}
  const ip = String(headers['x-forwarded-for'] || headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local')
    .split(',')[0].trim()
  const ua = String(headers['user-agent'] || '').slice(0, 80)
  return createHash('sha256').update('bjp-voice|' + ip + '|' + ua).digest('hex').slice(0, 20)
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

function pollStatus(meta) {
  if (meta.status === 'closed') return 'closed'
  if (meta.closesAt && Date.now() > Date.parse(meta.closesAt)) return 'closed'
  return 'open'
}

function ensurePollStore(store, pollId) {
  if (!store.polls[pollId] || typeof store.polls[pollId] !== 'object') {
    store.polls[pollId] = { counts: {}, voters: {} }
  }
  const poll = store.polls[pollId]
  if (!poll.counts || typeof poll.counts !== 'object') poll.counts = {}
  if (!poll.voters || typeof poll.voters !== 'object') poll.voters = {}
  return poll
}

function publicPoll(pollId, store) {
  const meta = POLL_CATALOG[pollId]
  if (!meta) return null
  const poll = ensurePollStore(store, pollId)
  const counts = {}
  let total = 0
  for (const opt of meta.options) {
    const n = poll.counts[opt.id] | 0
    counts[opt.id] = n
    total += n
  }
  return {
    id: meta.id,
    category: meta.category,
    status: pollStatus(meta),
    closesAt: meta.closesAt || null,
    question: meta.question,
    options: meta.options,
    counts,
    total,
    disclaimer: {
      hi: 'एक विकल्प चुनकर अपनी राय दर्ज करें। यह चुनाव आयोग का मतदान नहीं है।',
      en: 'Choose one option and record your opinion. This is not an Election Commission vote.'
    }
  }
}

function listPolls(store) {
  return Object.keys(POLL_CATALOG).map(id => publicPoll(id, store))
}

function parseBody(req) {
  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  if (!body || typeof body !== 'object') body = {}
  return body
}

function handleLegacyGet(res, store) {
  return json(res, 200, { ...publicCounts(store), persist, note: persist ? 'file' : 'memory' })
}

function handleLegacyPost(req, res, store) {
  const body = parseBody(req)
  const rawChoice = String(body.choice || '')
  if (!SUPPORT_CHOICES.includes(rawChoice)) return json(res, 400, { error: 'choice' })
  const choice = normalizeChoice(rawChoice)
  const rawMobile = String(body.mobile || body.phone || '').trim()
  const mobile = rawMobile ? normalizeMobile(rawMobile) : null
  if (rawMobile && !mobile) return json(res, 400, { error: 'mobile', message: 'valid 10-digit Indian mobile required' })
  const name = String(body.name || '').trim().slice(0, 60)
  const district = String(body.district || '').trim().slice(0, 40)
  const key = clientKey(req)
  const mHash = mobile ? mobileHash(mobile) : null

  for (const v of Object.values(store.voters)) {
    if (mHash && v && v.mobileHash === mHash) {
      const yours = normalizeChoice(v.choice)
      return json(res, 200, { ...publicCounts(store), already: true, yours })
    }
  }
  if (store.voters[key]) {
    const yours = normalizeChoice(store.voters[key].choice)
    return json(res, 200, { ...publicCounts(store), already: true, yours })
  }

  store[choice] += 1
  store.voters[key] = {
    choice,
    at: new Date().toISOString(),
    district: district || undefined,
    name: name || undefined,
    named: Boolean(name)
  }
  // Keep mobile in file for campaign contact (legacy). Not returned in GET.
  if (mobile) {
    store.voters[key].mobileHash = mHash
    store.voters[key].mobile = mobile
  }
  save(store)
  return json(res, 200, { ...publicCounts(store), already: false, yours: choice })
}

function handlePollPost(req, res, store, pollId) {
  const meta = POLL_CATALOG[pollId]
  if (!meta) return json(res, 404, { error: 'poll' })
  if (pollStatus(meta) === 'closed') {
    return json(res, 403, { error: 'closed', message: 'poll closed', poll: publicPoll(pollId, store) })
  }
  const body = parseBody(req)
  const choice = String(body.choice || '')
  if (!meta.options.some(o => o.id === choice)) return json(res, 400, { error: 'choice' })
  const rawMobile = String(body.mobile || body.phone || '').trim()
  const mobile = rawMobile ? normalizeMobile(rawMobile) : null
  if (rawMobile && !mobile) return json(res, 400, { error: 'mobile', message: 'valid 10-digit Indian mobile required' })
  const name = String(body.name || '').trim().slice(0, 60)
  const key = clientKey(req)
  const mHash = mobile ? mobileHash(mobile) : null
  const poll = ensurePollStore(store, pollId)

  const existingByKey = poll.voters[key]
  const existingByMobile = mHash
    ? Object.values(poll.voters).find(v => v && v.mobileHash === mHash)
    : null
  if (existingByKey || existingByMobile) {
    const yours = (existingByKey || existingByMobile).choice
    return json(res, 200, { ...publicPoll(pollId, store), already: true, yours })
  }

  poll.counts[choice] = (poll.counts[choice] | 0) + 1
  poll.voters[key] = {
    choice,
    at: new Date().toISOString(),
    named: Boolean(name),
    name: name || undefined
  }
  if (mobile) {
    poll.voters[key].mobileHash = mHash
    poll.voters[key].mobile = mobile // campaign contact — never returned on public GET
  }
  // Yes on statehood poll = aandolan support tally + contact lead
  if (pollId === 'statehood' && choice === 'yes') {
    store.yes = (store.yes | 0) + 1
    if (!store.voters[key]) {
      store.voters[key] = {
        choice: 'yes',
        at: new Date().toISOString(),
        name: name || undefined,
        named: Boolean(name),
        fromPoll: 'statehood'
      }
      if (mobile) {
        store.voters[key].mobileHash = mHash
        store.voters[key].mobile = mobile
      }
    }
  } else if (pollId === 'statehood' && (choice === 'no' || choice === 'later')) {
    store[choice] = (store[choice] | 0) + 1
  }
  save(store)
  return json(res, 200, { ...publicPoll(pollId, store), already: false, yours: choice })
}

export default async function handler(req, res) {
  res.setHeader?.('Cache-Control', 'no-store')
  const store = load()
  const url = req.url ? new URL(req.url, 'http://localhost') : null
  const queryPoll = url?.searchParams.get('poll') || null
  const queryList = url?.searchParams.get('list') === '1'

  if (req.method === 'GET') {
    if (queryList) {
      return json(res, 200, {
        polls: listPolls(store),
        persist,
        note: persist ? 'file' : 'memory',
        disclaimer: {
          hi: 'यह जनमत सर्वेक्षण केवल सार्वजनिक राय जानने के उद्देश्य से है। यह आधिकारिक चुनावी मतदान नहीं है।',
          en: 'This is a public opinion survey only. It is not an official election vote.'
        }
      })
    }
    if (queryPoll) {
      const poll = publicPoll(queryPoll, store)
      if (!poll) return json(res, 404, { error: 'poll' })
      return json(res, 200, { ...poll, persist, note: persist ? 'file' : 'memory' })
    }
    return handleLegacyGet(res, store)
  }

  if (req.method !== 'POST') return json(res, 405, { error: 'method' })

  const ip = String((req.headers || {})['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim()
  if (!take('vote:' + ip, 12) || !take('vote:all', 120)) {
    if (typeof res.setHeader === 'function') res.setHeader('Retry-After', '60')
    return json(res, 429, { error: 'rate_limit', message: 'too many requests' })
  }

  const body = parseBody(req)
  const pollId = String(body.pollId || body.poll || queryPoll || '').trim()
  if (pollId) return handlePollPost(req, res, store, pollId)
  return handleLegacyPost(req, res, store)
}
