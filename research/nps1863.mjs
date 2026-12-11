// The park's GIS of the 1863 landscape (NPS IRMA Data Store; Curt Musselman,
// Gettysburg NMP, 1997-1999; public domain) put on today's map. The layers
// (downloads/nps/<name>/, fetched by fetch.d/topography.sh) are shapefiles in
// NAD27 longitude/latitude, digitized on a board from the 1:7,200 General
// Management Plan base sheets, onto which the park historians had drawn the
// 1863 ground from the Warren survey of 1868-69 and early photographs.
//
// NAD27 is not WGS 84, and the digitizing added its own error, so the layers
// are fitted to today's map the way kromayer.mjs fitted Kromayer's plate at
// Cannae: control points are the park's own layer of historic buildings
// standing today (bldghist), each paired with the same building's outline in
// OpenStreetMap (downloads/osm-buildings.json); an affine fit (least squares)
// takes NAD27 lon/lat to WGS 84 lon/lat.
//   node research/nps1863.mjs                 the fit and its residuals
//   node research/nps1863.mjs geojson > research/notes/nps-1863.geojson
// The GeoJSON holds the 1863 layers clipped to the view's box (+-25 %),
// simplified to about 4 m, each feature with its layer and kind (and the
// record number where it is one record). Imported, it gives readLayer() and
// toWgs84() to other scripts.
import { fileURLToPath } from 'node:url';
import { readFileSync, existsSync } from 'node:fs';

const dl = (f) => fileURLToPath(new URL(`downloads/${f}`, import.meta.url));
export const kx = 85640, ky = 111030; // metres per degree at 39.8° N

/** Reads a shapefile and its .DBF: [{ props, type, parts }] (parts: arrays of [lon, lat]). */
export function readLayer(name) {
  const base = `${dl('nps')}/${name}/${name.toUpperCase()}`;
  if (!existsSync(`${base}.SHP`)) throw new Error(`missing ${base}.SHP; run research/fetch.sh`);
  const shp = readFileSync(`${base}.SHP`), dbf = readFileSync(`${base}.DBF`);
  const n = dbf.readUInt32LE(4), hlen = dbf.readUInt16LE(8), rlen = dbf.readUInt16LE(10), fields = [];
  for (let o = 32; dbf[o] !== 0x0d; o += 32) fields.push({ name: dbf.toString('latin1', o, o + 11).replace(/\0.*$/, ''), len: dbf[o + 16] });
  const out = [];
  for (let o = 100, i = 0; o < shp.length && i < n; i++) {
    const len = shp.readInt32BE(o + 4) * 2, c = o + 8, type = shp.readInt32LE(c), props = {};
    let p = hlen + i * rlen + 1;
    for (const f of fields) { props[f.name] = dbf.toString('latin1', p, p + f.len).trim(); p += f.len; }
    let parts = [];
    if (type === 1) parts = [[[shp.readDoubleLE(c + 4), shp.readDoubleLE(c + 12)]]];
    else if (type === 8) {
      const np = shp.readInt32LE(c + 36), pts = [];
      for (let k = 0; k < np; k++) pts.push([shp.readDoubleLE(c + 40 + 16 * k), shp.readDoubleLE(c + 48 + 16 * k)]);
      parts = [pts];
    } else if (type === 3 || type === 5) {
      const np = shp.readInt32LE(c + 36), nn = shp.readInt32LE(c + 40), starts = [];
      for (let k = 0; k < np; k++) starts.push(shp.readInt32LE(c + 44 + 4 * k));
      const p0 = c + 44 + 4 * np, pts = [];
      for (let k = 0; k < nn; k++) pts.push([shp.readDoubleLE(p0 + 16 * k), shp.readDoubleLE(p0 + 16 * k + 8)]);
      parts = starts.map((s, k) => pts.slice(s, starts[k + 1] ?? nn));
    }
    out.push({ props, type, parts });
    o = c + len;
  }
  return out;
}

// Control points: bldghist name -> the OSM way of the same building today.
const CONTROL = [
  ['Leister House', 710678007], ['Brian House', 451707950],
  ['Klingel House', 451797629], ['Sherfy House', 453157380], ['Sherfy Barn', 710894139],
  ['Rose House', 453156093], ['Bushman House', 453167592], ['Bushman Barn', 453167593],
  ['McPherson Barn', 711545174], ['Spangler Barn', 300102521], ['McClean Barn', 722396440],
  ['Slyder Barn', 762911194], ['Hummelbaurgh House', 710675406],
];

function osmBuildings() {
  const els = JSON.parse(readFileSync(dl('osm-buildings.json'))).elements;
  return new Map(els.filter((e) => e.type === 'way' && e.geometry).map((e) => {
    const g = e.geometry.slice(0, -1);
    return [e.id, { tags: e.tags || {}, lon: g.reduce((s, p) => s + p.lon, 0) / g.length, lat: g.reduce((s, p) => s + p.lat, 0) / g.length }];
  }));
}

function solve3(rows, k) { // least squares for v = a·x + b·y + c
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0];
  for (const r of rows) {
    const x = [r.x, r.y, 1];
    for (let i = 0; i < 3; i++) { v[i] += x[i] * r[k]; for (let j = 0; j < 3; j++) A[i][j] += x[i] * x[j]; }
  }
  for (let i = 0; i < 3; i++) {
    const p = A[i][i];
    for (let j = 0; j < 3; j++) A[i][j] /= p;
    v[i] /= p;
    for (let r = 0; r < 3; r++) if (r !== i) { const f = A[r][i]; for (let j = 0; j < 3; j++) A[r][j] -= f * A[i][j]; v[r] -= f * v[i]; }
  }
  return v;
}

// The pairs: the named ones above, then every other historic building whose
// point, moved by the named pairs' mean shift, falls inside 12 m of an OSM
// building's centre (the farms whose OSM outlines carry no name).
function pairs() {
  const osm = osmBuildings(), bld = readLayer('bldghist').filter((b) => b.parts[0]?.length);
  const named = new Map(CONTROL), out = [];
  for (const b of bld) {
    const id = named.get(b.props.NAME), o = id && osm.get(id);
    if (o) out.push({ name: b.props.NAME, osm: id, x: b.parts[0][0][0], y: b.parts[0][0][1], lon: o.lon, lat: o.lat });
  }
  const dx = out.reduce((s, p) => s + p.lon - p.x, 0) / out.length, dy = out.reduce((s, p) => s + p.lat - p.y, 0) / out.length;
  const taken = new Set(out.map((p) => p.name));
  for (const b of bld) {
    if (taken.has(b.props.NAME) || !/House|Barn/.test(b.props.NAME)) continue;
    const [x, y] = b.parts[0][0];
    let best = null, bd = 12;
    for (const [id, o] of osm) {
      const d = Math.hypot((o.lon - x - dx) * kx, (o.lat - y - dy) * ky);
      if (d < bd) { bd = d; best = [id, o]; }
    }
    if (best) out.push({ name: b.props.NAME, osm: best[0], x, y, lon: best[1].lon, lat: best[1].lat, matched: true });
  }
  return out;
}

let fit;
function getFit() {
  if (fit) return fit;
  const ps = pairs();
  return (fit = { ps, ax: solve3(ps, 'lon'), ay: solve3(ps, 'lat') });
}
/** NAD27 lon/lat of the park's layers -> WGS 84 lon/lat (the affine fit). */
export function toWgs84([x, y]) {
  const { ax, ay } = getFit();
  return [ax[0] * x + ax[1] * y + ax[2], ay[0] * x + ay[1] * y + ay[2]];
}

// The view (notes/topography.md, "The view") with 25 % on each side.
export const BOX = { w: -77.2861, s: 39.7692, e: -77.1839, n: 39.8638 };
const inBox = ([lon, lat]) => lon >= BOX.w && lon <= BOX.e && lat >= BOX.s && lat <= BOX.n;

function simplify(pts, tol = 4) {
  if (pts.length < 3) return pts;
  const a = pts[0], b = pts[pts.length - 1];
  const dx = (b[0] - a[0]) * kx, dy = (b[1] - a[1]) * ky, L = Math.hypot(dx, dy);
  let worst = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const px = (pts[i][0] - a[0]) * kx, py = (pts[i][1] - a[1]) * ky;
    const d = L === 0 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / L;
    if (d > worst) { worst = d; at = i; }
  }
  if (worst <= tol) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}
const round = (p) => [+p[0].toFixed(5), +p[1].toFixed(5)];
const fix = (pts) => simplify(pts.map(toWgs84)).map(round);

// What each layer's records stand for (from its FGDC metadata, downloads/nps/<name>.xml).
const LAYERS = {
  cover63: (p) => ({ woods: 'woods', orch: 'orchard', other: 'other-cover' })[p.COVER] || p.COVER,
  fenall63: () => 'fence',
  tree63: () => 'tree',
  stream63: () => 'stream',
  stmpy63: () => 'stream-area',
  street63: () => 'street',
  rail1863: () => 'railroad',
  damageln: (p) => (p.TYPE === '2' ? 'earthwork' : 'fence-damaged'),
  damagept: () => 'damage-point',
  bldghist: () => 'building-standing',
  road1895: (p) => `road1895-${p.TYPE.toLowerCase()}`,
};

const main = process.argv[1] === fileURLToPath(import.meta.url);
// Layers of many small lines or points (fences, trees, streams, fence damage,
// earthworks) go out as one Multi feature per kind; woods, orchards and the rest
// one feature per record.
const MERGE = new Set(['fenall63', 'tree63', 'stream63', 'damageln', 'street63']);
if (main && process.argv[2] === 'geojson') {
  const features = [], merged = new Map();
  for (const [name, kindOf] of Object.entries(LAYERS)) {
    for (const r of readLayer(name)) {
      if (!r.parts.length || !r.parts.flat().some(inBox)) continue;
      if (name === 'road1895' && !/^(ROAD|LANE)$/.test(r.props.TYPE)) continue; // edges and park paths
      const kind = kindOf(r.props);
      if (MERGE.has(name)) {
        const key = `${name}|${kind}|${r.props.NAME2_ || ''}`;
        if (!merged.has(key)) merged.set(key, { props: { layer: name, kind, ...(r.props.NAME2_ ? { from: r.props.NAME2_ } : {}) }, point: r.type === 1, geoms: [] });
        const m = merged.get(key);
        if (r.type === 1) m.geoms.push(round(toWgs84(r.parts[0][0])));
        else m.geoms.push(...r.parts.map(fix).filter((q) => q.length >= 2));
        continue;
      }
      const props = { layer: name, kind, recno: r.props.RECNO || r.props.BLDGID, ...(r.props.NAME ? { name: r.props.NAME } : {}) };
      let geometry;
      if (r.type === 1 || r.type === 8) geometry = { type: 'Point', coordinates: round(toWgs84(r.parts[0][0])) };
      else if (r.type === 5) {
        const rings = r.parts.map(fix).filter((q) => q.length >= 4);
        geometry = rings.length === 1 ? { type: 'Polygon', coordinates: rings } : { type: 'MultiPolygon', coordinates: rings.map((q) => [q]) };
      } else {
        const lines = r.parts.map(fix).filter((q) => q.length >= 2);
        geometry = lines.length === 1 ? { type: 'LineString', coordinates: lines[0] } : { type: 'MultiLineString', coordinates: lines };
      }
      features.push({ type: 'Feature', properties: props, geometry });
    }
  }
  for (const m of merged.values()) {
    features.push({ type: 'Feature', properties: { ...m.props, count: m.geoms.length },
      geometry: m.point ? { type: 'MultiPoint', coordinates: m.geoms } : { type: 'MultiLineString', coordinates: m.geoms } });
  }
  console.log(JSON.stringify({ type: 'FeatureCollection', features }).replace(/\},\{"type":"Feature"/g, '},\n{"type":"Feature"'));
} else if (main) {
  const { ps, ax, ay } = getFit();
  console.log(`affine fit on ${ps.length} buildings (NAD27 lon/lat -> WGS 84):`);
  const eq = (v) => `${v[0].toPrecision(10)} x + ${v[1].toPrecision(10)} y + ${v[2].toPrecision(10)}`;
  console.log(`  lon = ${eq(ax)}\n  lat = ${eq(ay)}`);
  const mid = toWgs84([-77.235, 39.815]);
  console.log(`  shift at -77.235, 39.815: ${Math.round((mid[0] + 77.235) * kx)} m east, ${Math.round((mid[1] - 39.815) * ky)} m north`);
  console.log('residuals (m, east and north), osm way:');
  let ss = 0;
  for (const p of ps) {
    const [lon, lat] = toWgs84([p.x, p.y]), e = (lon - p.lon) * kx, n = (lat - p.lat) * ky;
    ss += e * e + n * n;
    console.log(`  ${p.name.padEnd(26)} ${String(Math.round(e)).padStart(4)} ${String(Math.round(n)).padStart(4)}  way ${p.osm}${p.matched ? ' (nearest)' : ''}`);
  }
  console.log(`rms ${Math.sqrt(ss / ps.length).toFixed(1)} m`);
}
