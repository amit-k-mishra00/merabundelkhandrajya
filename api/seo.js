/**
 * /robots.txt and /sitemap.xml
 * Set SITE_URL (https://your-domain) so the sitemap lists the public origin.
 * Without it, the request host is used (correct on the live domain).
 */

const PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/itihaas.html', priority: '0.8', changefreq: 'monthly' },
  { path: '/rajya-kyon.html', priority: '0.8', changefreq: 'monthly' },
  { path: '/labh.html', priority: '0.8', changefreq: 'monthly' },
  { path: '/ghoshna.html', priority: '0.8', changefreq: 'monthly' },
  { path: '/janmat.html', priority: '0.7', changefreq: 'weekly' }
]

export function publicOrigin(req) {
  const configured = String(process.env.SITE_URL || '').trim().replace(/\/$/, '')
  if (/^https?:\/\//i.test(configured)) return configured
  const headers = req.headers || {}
  const host = String(headers['x-forwarded-host'] || headers.host || '').split(',')[0].trim()
  if (!host) return ''
  const proto = String(headers['x-forwarded-proto'] || (host.startsWith('localhost') ? 'http' : 'https')).split(',')[0].trim()
  return proto + '://' + host
}

function send(res, type, body) {
  const headers = {
    'Content-Type': type,
    'Cache-Control': 'public, max-age=3600'
  }
  if (typeof res.status === 'function') {
    Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value))
    return res.status(200).send(body)
  }
  res.writeHead(200, headers)
  res.end(body)
}

export function robotsBody(origin) {
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/'
  ]
  if (origin) lines.push('Sitemap: ' + origin + '/sitemap.xml')
  return lines.join('\n') + '\n'
}

export function sitemapBody(origin) {
  const urls = PAGES.map(page => {
    const loc = origin + page.path
    return [
      '  <url>',
      '    <loc>' + loc + '</loc>',
      '    <changefreq>' + page.changefreq + '</changefreq>',
      '    <priority>' + page.priority + '</priority>',
      '  </url>'
    ].join('\n')
  }).join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    ''
  ].join('\n')
}

export function handleSeo(req, res) {
  const url = String(req.url || '')
  const origin = publicOrigin(req)
  const wantsRobots = url.includes('robots') || /[?&]doc=robots(?:&|$)/.test(url)
  if (wantsRobots) return send(res, 'text/plain; charset=utf-8', robotsBody(origin))
  return send(res, 'application/xml; charset=utf-8', sitemapBody(origin))
}

export default function handler(req, res) {
  return handleSeo(req, res)
}
