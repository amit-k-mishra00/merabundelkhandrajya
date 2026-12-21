import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'public', 'data')
const fullPath = join(dataDir, '_districts-full.json')
const GIST_DISTRICTS =
  'https://gist.githubusercontent.com/maneetgoyal/c64e9a177a993a8081d8943d0948fa16/raw/indian-districts-simplified.json'

if (!existsSync(fullPath)) {
  console.log('Downloading district source…')
  const res = await fetch(GIST_DISTRICTS)
  if (!res.ok) throw new Error('Failed to download district source: ' + res.status)
  writeFileSync(fullPath, Buffer.from(await res.arrayBuffer()))
}

/** Canonical site districts — must match app.js / knowledge.js */
const DISTRICTS = [
  { id: 'jalaun', name: 'जालौन', state: 'उत्तर प्रदेश', stateCode: 'UP', match: /^(jalaun)$/i },
  { id: 'hamirpur', name: 'हमीरपुर', state: 'उत्तर प्रदेश', stateCode: 'UP', match: /^(hamirpur)$/i },
  { id: 'jhansi', name: 'झाँसी', state: 'उत्तर प्रदेश', stateCode: 'UP', match: /^(jhansi)$/i, label: 'झाँसी' },
  { id: 'mahoba', name: 'महोबा', state: 'उत्तर प्रदेश', stateCode: 'UP', match: /^(mahoba)$/i },
  { id: 'banda', name: 'बाँदा', state: 'उत्तर प्रदेश', stateCode: 'UP', match: /^(banda)$/i },
  { id: 'chitrakoot', name: 'चित्रकूट', state: 'उत्तर प्रदेश', stateCode: 'UP', match: /^(chitrakoot|chitrakut)$/i },
  { id: 'lalitpur', name: 'ललितपुर', state: 'उत्तर प्रदेश', stateCode: 'UP', match: /^(lalitpur)$/i },
  { id: 'datia', name: 'दतिया', state: 'मध्य प्रदेश', stateCode: 'MP', match: /^(datia)$/i },
  { id: 'niwari', name: 'निवाड़ी', state: 'मध्य प्रदेश', stateCode: 'MP', match: /^(niwari|niwadi)$/i },
  { id: 'tikamgarh', name: 'टीकमगढ़', state: 'मध्य प्रदेश', stateCode: 'MP', match: /^(tikamgarh|tikam garh)$/i },
  { id: 'chhatarpur', name: 'छतरपुर', state: 'मध्य प्रदेश', stateCode: 'MP', match: /^(chhatarpur|chhattarpur)$/i },
  { id: 'panna', name: 'पन्ना', state: 'मध्य प्रदेश', stateCode: 'MP', match: /^(panna)$/i },
  { id: 'damoh', name: 'दमोह', state: 'मध्य प्रदेश', stateCode: 'MP', match: /^(damoh)$/i },
  { id: 'sagar', name: 'सागर', state: 'मध्य प्रदेश', stateCode: 'MP', match: /^(sagar)$/i, excludeState: /^(madhya pradesh)$/i }
]

function ringBBox(ring) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const [x, y] of ring) {
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
  }
  return [minX, minY, maxX, maxY]
}

function featureCentroid(geom) {
  const ring = geom.type === 'Polygon' ? geom.coordinates[0] : geom.coordinates[0][0]
  let sx = 0, sy = 0
  for (const [x, y] of ring) { sx += x; sy += y }
  return [sx / ring.length, sy / ring.length]
}

function simplifyRing(ring, tolerance = 0.008) {
  if (ring.length <= 4) return ring
  const kept = [ring[0]]
  for (let i = 1; i < ring.length - 1; i++) {
    const prev = kept[kept.length - 1]
    const cur = ring[i]
    const dx = cur[0] - prev[0], dy = cur[1] - prev[1]
    if (dx * dx + dy * dy >= tolerance * tolerance) kept.push(cur)
  }
  kept.push(ring[ring.length - 1])
  return kept
}

function simplifyGeom(geom, tolerance) {
  if (geom.type === 'Polygon') {
    return { type: 'Polygon', coordinates: geom.coordinates.map(r => simplifyRing(r, tolerance)) }
  }
  if (geom.type === 'MultiPolygon') {
    return {
      type: 'MultiPolygon',
      coordinates: geom.coordinates.map(poly => poly.map(r => simplifyRing(r, tolerance)))
    }
  }
  return geom
}

const geo = JSON.parse(readFileSync(fullPath, 'utf8'))
const found = []
const missing = []

for (const d of DISTRICTS) {
  const candidates = geo.features.filter(f => {
    const dist = String(f.properties?.District || f.properties?.district || '').trim()
    const state = String(f.properties?.STATE || f.properties?.ST_NM || f.properties?.state || '').trim()
    if (!d.match.test(dist)) return false
    if (d.excludeState && !d.excludeState.test(state)) return false
    if (d.stateCode === 'UP' && !/uttar\s*pradesh/i.test(state)) return false
    if (d.stateCode === 'MP' && !/madhya\s*pradesh/i.test(state)) return false
    return true
  })
  if (!candidates.length) {
    missing.push(d.name)
    continue
  }
  if (candidates.length > 1) {
    const scored = candidates.map(f => {
      const c = featureCentroid(f.geometry)
      return { f, c }
    })
    scored.sort((a, b) => a.c[0] - b.c[0])
    candidates.length = 0
    candidates.push(scored[0].f)
  }
  const f = candidates[0]
  const centroid = featureCentroid(f.geometry)
  found.push({
    type: 'Feature',
    properties: {
      id: d.id,
      name: d.name,
      label: d.label || d.name,
      state: d.state,
      stateCode: d.stateCode
    },
    geometry: simplifyGeom(f.geometry, 0.012)
  })
}

if (missing.length) {
  const osmPath = join(dataDir, '_niwari-osm.json')
  if (missing.includes('निवाड़ी') && existsSync(osmPath)) {
    const osm = JSON.parse(readFileSync(osmPath, 'utf8').replace(/^\uFEFF/, ''))
    const feat = osm.features?.[0]
    const d = DISTRICTS.find(x => x.id === 'niwari')
    if (feat?.geometry && d) {
      found.push({
        type: 'Feature',
        properties: { id: d.id, name: d.name, label: d.name, state: d.state, stateCode: d.stateCode, source: 'OpenStreetMap administrative boundary (2018+ district)' },
        geometry: simplifyGeom(feat.geometry, 0.01)
      })
      missing.splice(missing.indexOf('निवाड़ी'), 1)
    }
  }
}
if (missing.length) {
  console.error('Missing districts in source GeoJSON:', missing.join(', '))
  process.exit(1)
}

// Simplified state outlines (same district source — grouped by STATE)
const byState = new Map()
for (const f of geo.features) {
  const state = String(f.properties?.STATE || '').trim()
  if (!state) continue
  if (!byState.has(state)) byState.set(state, [])
  byState.get(state).push(f.geometry)
}

function mergeStateGeoms(geoms) {
  const polys = []
  for (const g of geoms) {
    if (g.type === 'Polygon') polys.push(g.coordinates)
    else if (g.type === 'MultiPolygon') polys.push(...g.coordinates)
  }
  return polys.length === 1
    ? { type: 'Polygon', coordinates: polys[0] }
    : { type: 'MultiPolygon', coordinates: polys }
}

const stateFeatures = [...byState.entries()].map(([state, geoms]) => ({
  type: 'Feature',
  properties: { name: state },
  geometry: simplifyGeom(mergeStateGeoms(geoms), 0.055)
}))

writeFileSync(
  join(dataDir, 'india-states-lite.geojson'),
  JSON.stringify({ type: 'FeatureCollection', meta: { source: 'State boundaries derived from simplified district open data', license: 'CC BY 2.5 India lineage' }, features: stateFeatures }),
  'utf8'
)

const collection = {
  type: 'FeatureCollection',
  meta: {
    source: 'Simplified Indian district boundaries (open data); filtered to site’s 14 districts',
    license: 'CC BY 2.5 India (DataMeet community maps lineage)',
    proposedRegion: true,
    note: 'प्रस्तावित बुंदेलखंड क्षेत्र — अंतिम सीमाएँ संवैधानिक प्रक्रिया में तय होंगी।'
  },
  features: found
}

let bounds = [Infinity, Infinity, -Infinity, -Infinity]
for (const f of found) {
  const rings = f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map(p => p[0])
  for (const ring of rings) {
    const b = ringBBox(ring)
    bounds[0] = Math.min(bounds[0], b[0])
    bounds[1] = Math.min(bounds[1], b[1])
    bounds[2] = Math.max(bounds[2], b[2])
    bounds[3] = Math.max(bounds[3], b[3])
  }
}

writeFileSync(join(dataDir, 'bundelkhand-districts.geojson'), JSON.stringify({ ...collection, bounds }), 'utf8')

const meta = {
  districts: DISTRICTS.map(d => ({
    id: d.id,
    name: d.name,
    state: d.state,
    stateCode: d.stateCode,
    centroid: found.find(f => f.properties.id === d.id)
      ? featureCentroid(found.find(f => f.properties.id === d.id).geometry)
      : null
  })),
  bounds,
  animationOrder: DISTRICTS.map(d => d.id)
}

writeFileSync(join(dataDir, 'map-districts-meta.json'), JSON.stringify(meta, null, 2), 'utf8')
console.log('Wrote', found.length, 'districts; bounds', bounds)