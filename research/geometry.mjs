// The outlines battle.yaml draws for the ground of 1863, traced as
// notes/topography.md decides:
// - from the park's 1863 layers (notes/nps-1863.geojson, fitted to today's
//   map by nps1863.mjs): the woods, thickets, orchards, fences and the
//   breastworks;
// - from them by raster.mjs: the town's blocks between the street edges, and
//   the fields the sources name, closed by fences, roads and woods;
// - from OpenStreetMap (notes/osm-features.geojson): the roads of 1863, the
//   streams, the railroad and its graded bed, the places, and the modern works
//   left out of the relief.
// assemble.mjs runs it into downloads/geometry.yaml.
//   node research/geometry.mjs
// Prints one YAML flow line per outline, after a "# group: name" line; a
// group of several outlines with one name is one area or feature.
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { kx, ky } from './dem.mjs';
import { Grid } from './raster.mjs';

const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const r5 = (v) => +v.toFixed(5);
const flow = (pts) => `[${pts.map(([a, b]) => `[${r5(a)}, ${r5(b)}]`).join(', ')}]`;
const out = [];
const say = (group, name, s) => out.push(`# ${group}: ${name}\n${s}`);

// Douglas-Peucker in metres.
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const d = (p, a, b) => {
    const [px, py, ax, ay, bx, by] = [p[0] * kx, p[1] * ky, a[0] * kx, a[1] * ky, b[0] * kx, b[1] * ky];
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy, t = L ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L)) : 0;
    return Math.hypot(px - ax - t * vx, py - ay - t * vy);
  };
  let k = 0, m = 0;
  for (let i = 1; i < pts.length - 1; i++) { const x = d(pts[i], pts[0], pts.at(-1)); if (x > m) { m = x; k = i; } }
  if (m <= tol) return [pts[0], pts.at(-1)];
  return [...simplify(pts.slice(0, k + 1), tol).slice(0, -1), ...simplify(pts.slice(k), tol)];
}
const ring = (pts, tol) => { const open = pts.length > 1 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1] ? pts.slice(0, -1) : pts; const s = simplify([...open, open[0]], tol); return s.slice(0, -1); };
const ha = (r) => { let a = 0; for (let k = 0; k < r.length; k++) { const p = r[k], q = r[(k + 1) % r.length]; a += p[0] * kx * q[1] * ky - q[0] * kx * p[1] * ky; } return Math.abs(a / 2) / 1e4; };
const inside = ([x, y], poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

// The box tools/terrain.mjs covers (the view and a quarter of it again on each
// side), and the view. Only the view line: the rest of battle.in.yaml holds
// @@placeholders@@ that are not YAML yet.
const { view } = YAML.parse(readFileSync(new URL('battle.in.yaml', import.meta.url), 'utf8').split('\n').find((l) => l.startsWith('view:')));
const [lon0, lat0] = view.center, [wKm, hKm] = view.size_km;
const frame = (f) => ({ w: r5(lon0 - (wKm * 500 * f) / kx), e: r5(lon0 + (wKm * 500 * f) / kx), s: r5(lat0 - (hKm * 500 * f) / ky), n: r5(lat0 + (hKm * 500 * f) / ky) });
const box = frame(1.5), seen = frame(1.1);
const within = (b) => ([lon, lat]) => lon >= b.w && lon <= b.e && lat >= b.s && lat <= b.n;
const touches = (b) => (pts) => pts.some(within(b));

const nps = read('notes/nps-1863.geojson').features, osm = read('notes/osm-features.geojson').features;
const layer = (l, kind) => nps.filter((f) => f.properties.layer === l && (!kind || f.properties.kind === kind));
const rings = (f) => f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((p) => p[0]) : [];
const paths = (f) => f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [];
const osmNamed = (s, kind) => osm.filter((f) => f.properties.name.startsWith(s) && (!kind || f.properties.kind === kind));
const one = (s, kind) => { const f = osmNamed(s, kind); if (f.length !== 1) throw new Error(`${f.length} OSM features named ${s}`); return f[0]; };

// ---- Woods, thickets and orchards of 1863 (cover63), named as topography.md 5 names them.
const WOODS = {
  123: "Herbst's woods", 151: "Culp's Hill woods", 202: "Spangler's Spring woods", 158: "Wolf's Hill woods", 214: "Wolf's Hill woods",
  306: 'Rose woods', 308: 'Rose woods', 298: 'Rose woods', 314: 'Big Round Top woods', 359: "Bushman's woods", 295: "Biesecker's woods",
  183: "Pitzer's woods", 396: "Spangler's and McMillan's woods", 146: "Shultz's woods", 133: "Shultz's woods", 94: "Sheads' woods",
  261: "Weikert's woods", 198: "Ziegler's Grove", 217: 'Copse of trees', 239: 'Powers Hill woods', 110: 'Herr Ridge woods',
};
const ORCHARDS = { 271: 'Peach Orchard', 259: 'Peach Orchard' };
const woodsCover = [];
for (const f of layer('cover63')) for (const r of rings(f)) {
  if (!touches(box)(r)) continue;
  const kind = f.properties.kind, rec = +f.properties.recno;
  const s = ring(r, kind === 'woods' ? 4 : 3);
  if (s.length < 3 || ha(s) < 0.03) continue;
  if (kind === 'woods') { woodsCover.push(s); say('woods', WOODS[rec] || '', flow(s)); }
  else if (kind === 'orchard') say('orchard', ORCHARDS[rec] || '', flow(s));
  else say('thicket', '', flow(s));
}

// ---- The fences of 1863 (fenall63), but for the stone wall at the Angle, drawn on its own.
const ANGLE = [[-77.2363, 39.8126], [-77.2364, 39.8135], [-77.2356, 39.8135], [-77.2355, 39.8144]];
const near = (p, q, m) => Math.hypot((p[0] - q[0]) * kx, (p[1] - q[1]) * ky) < m;
const onAngle = (l) => l.every((p) => ANGLE.some((a, k) => k && segNear(p, ANGLE[k - 1], a, 6)));
function segNear(p, a, b, m) {
  const [px, py, ax, ay, bx, by] = [p[0] * kx, p[1] * ky, a[0] * kx, a[1] * ky, b[0] * kx, b[1] * ky];
  const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy, t = L ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L)) : 0;
  return Math.hypot(px - ax - t * vx, py - ay - t * vy) < m;
}
const fences = paths(layer('fenall63')[0]).filter(touches(seen));
say('wall', 'Stone wall at the Angle', flow(ANGLE));
for (const l of fences) if (!onAngle(l)) say('fence', 'Fences of 1863', flow(l));

// ---- Breastworks of 2-3 July (damageln, earthworks): Culp's Hill and the rest.
for (const l of paths(layer('damageln', 'earthwork')[0])) if (touches(seen)(l)) say('breastwork', 'Breastworks', flow(l));

// ---- Roads of 1863 (OSM ways that keep their line), the lanes, the railroad and the graded bed west of town.
const ROADS = {
  'Chambersburg Pike': 'road', 'Hagerstown or Fairfield Road': 'road', 'Mummasburg Road': 'road', 'Carlisle Road': 'road',
  'Harrisburg or Heidlersburg Road': 'road', 'York Pike': 'road', 'Hanover Road': 'road', 'Baltimore Pike': 'road', 'Taneytown Road': 'road',
  'Emmitsburg Road': 'road', 'Wheatfield Road': 'track', 'Millerstown Road': 'track', 'Granite Schoolhouse Lane': 'track',
  "McAllister's Mill road": 'track', "Herr's Ridge Road": 'track', 'Black Horse Tavern Road': 'track', 'Old Mill Road': 'track',
  'Low Dutch Road': 'track', 'Hunterstown Road': 'track',
};
for (const [name, kind] of Object.entries(ROADS)) {
  const f = one(name, 'road-1863');
  for (const l of paths(f)) if (touches(box)(l)) say(kind, name, flow(simplify(l, 3)));
}
for (const f of osm.filter((f) => f.properties.kind === 'lane-1863')) for (const l of paths(f)) say('track', f.properties.name.replace(/ farm lanes$/, ' farm lane').replace('Bushman and Slyder farm lane', 'Bushman and Slyder lane'), flow(simplify(l, 3)));
say('railroad', 'Gettysburg Railroad', flow(simplify(paths(one('Gettysburg Railroad', 'railroad-1863'))[0], 3)));
say('railroad-bed', 'Unfinished railroad bed', flow(simplify(paths(one('Unfinished railroad bed', 'railroad-cut-1863'))[0], 3)));

// ---- Streams, today's named courses (the 1863 ones are unnamed; they lie within metres).
const STREAMS = ['Willoughby Run', 'Stevens Run', 'Rock Creek', 'Plum Run', 'Rose Run', 'Spangler Spring Run', 'Pitzer Run', 'Guinn Run', 'Winebrenner Run', 'Jones Bridge Run', "Blocher's Run", 'Benner Run', 'White Run', 'Marsh Creek'];
const streamLines = {};
for (const name of STREAMS) {
  streamLines[name] = [];
  for (const l of paths(one(name, 'stream'))) {
    const parts = []; let cur = [];
    for (const p of l) { if (within(box)(p)) cur.push(p); else if (cur.length) { parts.push(cur); cur = []; } }
    if (cur.length) parts.push(cur);
    for (const c of parts) if (c.length > 1) { streamLines[name].push(c); say('stream', name, flow(simplify(c, 3))); }
  }
}

// ---- The town of 1863: the blocks between the street edges (street63), and today's streets that keep their line.
{
  const town = { w: -77.2420, e: -77.2225, s: 39.8200, n: 39.8420 };
  const g = new Grid(town, 2);
  for (const l of paths(layer('street63')[0])) g.line(l, 1.5);
  const { label, parts } = g.components(0);
  // The cells between the two edges of every street form one long, thin run; the blocks are the rest, inside.
  const streets = parts.filter((p) => !p.edge).sort((a, b) => b.cells - a.cells)[0];
  let n = 0;
  for (const p of parts) {
    if (p.edge || p === streets || p.ha < 0.14) continue;
    const r = g.outline(label, p.id);
    if (!r) continue;
    const s = ring(r, 2.5);
    if (s.length >= 3) { say('block', `Block ${++n}`, flow(s)); }
  }
  for (const l of paths(one('Streets of the 1863 borough', 'street-1863'))) say('street', 'Street', flow(simplify(l, 2)));
}

// ---- Fields the sources name, closed by fences, roads and woods (a 4 m grid over the view).
{
  const g = new Grid(seen, 4);
  for (const l of fences) g.line(l, 2.5);
  for (const name of Object.keys(ROADS)) for (const l of paths(one(name, 'road-1863'))) g.line(l, 5);
  for (const r of woodsCover) g.polygon(r);
  const { label, parts } = g.components(0);
  const FIELDS = [
    // [group, name, a point in it]
    ['wheat', 'The Wheatfield', [-77.2424, 39.7976]],
    ['wheat', "Wheat on McPherson's Ridge", [-77.2492, 39.8397]],
    ['wheat', 'Wheat at the Bliss farm', [-77.2420, 39.8160]],
    ['corn', 'Cornfield on Cemetery Hill', [-77.2305, 39.8203]],
  ];
  for (const [group, name, at] of FIELDS) {
    const i = Math.floor(g.x(at[0])), j = Math.floor(g.y(at[1])), id = label[j * g.nx + i];
    const p = parts.find((q) => q.id === id);
    if (!p || p.edge || p.ha > 40) { process.stderr.write(`no closed field at ${name} (${p ? `${p.ha.toFixed(1)} ha${p.edge ? ', open to the edge' : ''}` : 'on a fence'})\n`); continue; }
    say(group, name, flow(ring(g.outline(label, id), 4)));
  }
}

// ---- Meadow and wet ground along the streams (a guess for the widths: topography.md 11).
{
  const strip = (group, name, lines, r, pick = () => true) => {
    const g = new Grid(seen, 5);
    for (const l of lines) g.line(l.filter(pick), r);
    const { label, parts } = g.components(1);
    for (const p of parts) if (p.ha > 0.3) say(group, name, flow(ring(g.outline(label, p.id), 6)));
  };
  strip('meadow', 'Meadow along Willoughby Run', streamLines['Willoughby Run'], 40);
  strip('meadow', 'Meadow along Rock Creek', streamLines['Rock Creek'], 60);
  strip('meadow', "Spangler's meadow", streamLines['Spangler Spring Run'], 50);
  // Plum Run: bogs and thickets in the Valley of Death and below the Trostle farm (LRT CLI p. 48), meadow above.
  strip('marsh', 'Plum Run', streamLines['Plum Run'], 30, ([, lat]) => lat < 39.8015);
  strip('meadow', 'Meadow along Plum Run', streamLines['Plum Run'], 40, ([, lat]) => lat >= 39.8015);
}

// ---- Evergreen Cemetery (1854).
say('cemetery', 'Evergreen Cemetery', flow(ring(rings(one('Evergreen Cemetery', 'cemetery-1863'))[0], 2)));

// ---- Modern works whose ground the relief fills in from round them (topography.md 9).
for (const f of osm.filter((f) => f.properties.kind === 'modern')) {
  if (f.geometry.type === 'Point') continue;
  for (const r of rings(f)) if (touches(box)(r) && ha(r) > 0.15) say('exclude', f.properties.name.replace(/ in view.*$/, '').replace(/ \(.*$/, ''), flow(ring(r, 3)));
}
for (const l of paths(one('US 15 bypass', 'modern-road'))) if (touches(box)(l)) say('exclude-line 40', 'US 15 bypass', flow(simplify(l, 5)));
for (const f of osm.filter((f) => f.properties.kind === 'modern-rail')) for (const l of paths(f)) say('exclude-line 25', f.properties.name.replace(/ \(.*$/, '').replace(/:.*$/, ''), flow(simplify(l, 5)));

console.log(out.join('\n'));
