import { readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const geo = JSON.parse(readFileSync(join(root, 'public', 'data', 'bundelkhand-districts.geojson'), 'utf8'))

const WIDTH = 920
const HEIGHT = 740
const PAD = 36

const FILL = { UP: '#f0cc3a', MP: '#3ec4d0' }
const STROKE = '#1c3f78'

/** Small label nudges after projection, in SVG pixels. */
const NUDGE = {
  datia: [-6, 4],
  mahoba: [4, 8],
  hamirpur: [6, 0],
  lalitpur: [4, 0],
  tikamgarh: [0, 6],
  chitrakoot: [-8, 4],
  banda: [0, 4],
  panna: [6, 0],
  sagar: [8, -4],
  damoh: [0, 4],
  jalaun: [0, 4],
  chhatarpur: [0, 4]
}

/** Jhansi wraps Niwari, so its area centroid falls on the neighbour. */
const LABEL_AT = {
  jhansi: [318, 188],
  niwari: [246, 272]
}

const FONT = {
  niwari: 22,
  datia: 24,
  mahoba: 24,
  hamirpur: 26
}

function ringsOf (geom) {
  if (geom.type === 'Polygon') return geom.coordinates
  if (geom.type === 'MultiPolygon') return geom.coordinates.flat()
  return []
}

function polygonsOf (geom) {
  if (geom.type === 'Polygon') return [geom.coordinates]
  if (geom.type === 'MultiPolygon') return geom.coordinates
  return []
}

function ringArea (ring) {
  let a = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
  }
  return a / 2
}

function ringCentroid (ring) {
  let a = 0, cx = 0, cy = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[j]
    const [x1, y1] = ring[i]
    const f = x0 * y1 - x1 * y0
    a += f
    cx += (x0 + x1) * f
    cy += (y0 + y1) * f
  }
  a *= 0.5
  if (Math.abs(a) < 1e-12) {
    const n = ring.length || 1
    return [ring.reduce((s, p) => s + p[0], 0) / n, ring.reduce((s, p) => s + p[1], 0) / n]
  }
  return [cx / (6 * a), cy / (6 * a)]
}

function largestRing (geom) {
  const rings = polygonsOf(geom).map(poly => poly[0]).filter(Boolean)
  rings.sort((a, b) => Math.abs(ringArea(b)) - Math.abs(ringArea(a)))
  return rings[0]
}

let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
for (const f of geo.features) {
  for (const ring of ringsOf(f.geometry)) {
    for (const [x, y] of ring) {
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
  }
}

const innerW = WIDTH - PAD * 2
const innerH = HEIGHT - PAD * 2 - 28
const scale = Math.min(innerW / (maxX - minX), innerH / (maxY - minY))
const offX = PAD + (innerW - (maxX - minX) * scale) / 2
const offY = PAD + (innerH - (maxY - minY) * scale) / 2

function project ([lon, lat]) {
  return [offX + (lon - minX) * scale, offY + (maxY - lat) * scale]
}

function pathFromGeom (geom) {
  return polygonsOf(geom).map(poly =>
    poly.map(ring => {
      const pts = ring.map(project)
      return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('') + 'Z'
    }).join('')
  ).join('')
}

const districts = geo.features.map(f => {
  const id = f.properties.id
  const ring = largestRing(f.geometry)
  const [cx, cy] = ringCentroid(ring)
  const [x, y] = project([cx, cy])
  const [dx, dy] = NUDGE[id] || [0, 0]
  const placed = LABEL_AT[id]
  return {
    id,
    name: f.properties.label || f.properties.name,
    state: f.properties.stateCode,
    d: pathFromGeom(f.geometry),
    x: placed ? placed[0] : x + dx,
    y: placed ? placed[1] : y + dy,
    size: FONT[id] || 30
  }
})

const paths = districts.map(d =>
  `  <path class="d d-${d.state.toLowerCase()}" data-id="${d.id}" d="${d.d}" fill="${FILL[d.state]}" stroke="${STROKE}" stroke-width="1.7" stroke-linejoin="round"/>`
).join('\n')

const labels = districts.map(d =>
  `  <text class="lbl" x="${d.x.toFixed(1)}" y="${d.y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${d.size}">${d.name}</text>`
).join('\n')

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="map-title map-desc">
  <title id="map-title">बुन्देलखण्ड के ज़िले</title>
  <desc id="map-desc">उत्तर प्रदेश और मध्य प्रदेश के बुन्देलखण्ड ज़िलों का डिजिटल नक्शा। पीला उत्तर प्रदेश, फ़िरोज़ी मध्य प्रदेश।</desc>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#f7f1e4"/>
  <g class="districts">
${paths}
  </g>
  <g class="labels" fill="#1a140f" stroke="#f7f1e4" stroke-width="4" paint-order="stroke fill" font-family="Nirmala UI, Mangal, Noto Sans Devanagari, Noto, sans-serif" font-weight="700">
${labels}
  </g>
  <g class="legend" font-family="Nirmala UI, Mangal, Noto Sans Devanagari, Noto, sans-serif" font-size="15" font-weight="700" fill="#3a2c22">
    <rect x="36" y="${HEIGHT - 34}" width="16" height="16" rx="2" fill="${FILL.UP}" stroke="${STROKE}" stroke-width="1.2"/>
    <text x="58" y="${HEIGHT - 21}">उत्तर प्रदेश</text>
    <rect x="178" y="${HEIGHT - 34}" width="16" height="16" rx="2" fill="${FILL.MP}" stroke="${STROKE}" stroke-width="1.2"/>
    <text x="200" y="${HEIGHT - 21}">मध्य प्रदेश</text>
  </g>
</svg>
`

const out = join(root, 'public', 'assets', 'bundelkhand-map.svg')
writeFileSync(out, svg, 'utf8')
console.log('Wrote', out, 'districts', districts.length)
for (const d of districts) console.log(d.id, d.x.toFixed(1), d.y.toFixed(1), d.size)
