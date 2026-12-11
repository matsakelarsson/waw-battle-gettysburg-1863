// Today's ground round Gettysburg from the OpenStreetMap extracts in downloads/
// (sh research/fetch.sh): the roads that follow the roads of 1863, the streams,
// the railroad and its cuts, the farms, houses, churches and landmarks that
// stood in 1863, the hills, and the modern works the relief should leave out.
// Prints GeoJSON (lon/lat, 5 decimals, simplified to about 8 m); each feature
// carries the OSM ids it was built from. A road also carries `on_1895_road`:
// the share of its length within 20 m of a road or lane of the park's 1895
// survey (nps1863.mjs, layer road1895), or of a street of the 1863 borough
// (street63): the evidence that it keeps an old line.
//   node research/osm-features.mjs > research/notes/osm-features.geojson
// notes/topography.md says which of these stand for the ground of 1863.
import { fileURLToPath } from 'node:url';
import { readFileSync, existsSync } from 'node:fs';
import { readLayer, toWgs84, BOX } from './nps1863.mjs';

const dl = (f) => fileURLToPath(new URL(`downloads/${f}`, import.meta.url));
const hasGeom = (e) => Boolean(e.geometry || e.members?.some((m) => m.geometry));
const elements = new Map();
for (const f of ['osm-water.json', 'osm-modern.json', 'osm-roads.json', 'osm-named.json', 'osm-buildings.json', 'osm-landcover.json']) {
  if (!existsSync(dl(f))) { console.error(`missing downloads/${f}; run research/fetch.sh`); continue; }
  for (const e of JSON.parse(readFileSync(dl(f))).elements) {
    const key = `${e.type}/${e.id}`, old = elements.get(key);
    if (!old || (hasGeom(e) && !hasGeom(old))) elements.set(key, e);
  }
}
const get = (type, id) => {
  const e = elements.get(`${type}/${id}`);
  if (!e) throw new Error(`${type} ${id} is not in the downloads`);
  return e;
};

// The view +-25 % (nps1863.mjs BOX), to clip the filtered sets.
const inView = (g) => g.some((p) => p.lon >= BOX.w && p.lon <= BOX.e && p.lat >= BOX.s && p.lat <= BOX.n);

const kx = 85640, ky = 111030; // metres per degree at 39.8° N
function simplify(pts, tol = 8) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const dx = (b.lon - a.lon) * kx, dy = (b.lat - a.lat) * ky, L = Math.hypot(dx, dy);
  let worst = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const px = (pts[i].lon - a.lon) * kx, py = (pts[i].lat - a.lat) * ky;
    const d = L === 0 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / L;
    if (d > worst) { worst = d; at = i; }
  }
  if (worst <= tol) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}
const coords = (pts) => simplify(pts).map((p) => [+p.lon.toFixed(5), +p.lat.toFixed(5)]);
const same = (p, q) => p.lat === q.lat && p.lon === q.lon;

// Joins way geometries end to end into as few lines (or rings) as they allow.
function chain(geoms) {
  const left = geoms.map((g) => [...g]), out = [];
  while (left.length) {
    let line = left.shift(), grew = true;
    while (grew) {
      grew = false;
      for (let i = 0; i < left.length; i++) {
        const g = left[i];
        if (same(line.at(-1), g[0])) line = [...line, ...g.slice(1)];
        else if (same(line.at(-1), g.at(-1))) line = [...line, ...[...g].reverse().slice(1)];
        else if (same(line[0], g.at(-1))) line = [...g, ...line.slice(1)];
        else if (same(line[0], g[0])) line = [...[...g].reverse(), ...line.slice(1)];
        else continue;
        left.splice(i, 1); grew = true; break;
      }
    }
    out.push(line);
  }
  return out;
}

function rings(ref) {
  const [type, id] = ref.split('/'), e = get(type, id);
  if (type === 'way') return [e.geometry];
  return chain(e.members.filter((m) => m.type === 'way' && m.role !== 'inner' && m.geometry).map((m) => m.geometry));
}

const features = [];
function area(name, kind, refs, props = {}) {
  if (!refs.length) { console.error(`nothing for ${name}`); return; }
  const polys = refs.flatMap(rings).filter((r) => r.length > 3).map((r) => [coords(r)]);
  features.push({ type: 'Feature', properties: { name, kind, osm: refs, ...props },
    geometry: polys.length === 1 ? { type: 'Polygon', coordinates: polys[0] } : { type: 'MultiPolygon', coordinates: polys } });
}
const wayGeoms = (refs) => refs.flatMap((r) => {
  const [type, id] = r.split('/'), e = get(type, id);
  return type === 'way' ? [e.geometry] : e.members.filter((m) => m.type === 'way' && m.geometry).map((m) => m.geometry);
});
function line(name, kind, refs, props = {}) {
  if (!refs.length) { console.error(`nothing for ${name}`); return; }
  const lines = chain(wayGeoms(refs)).map(coords);
  features.push({ type: 'Feature', properties: { name, kind, osm: refs, ...props },
    geometry: lines.length === 1 ? { type: 'LineString', coordinates: lines[0] } : { type: 'MultiLineString', coordinates: lines } });
}
function point(name, kind, ref, props = {}) {
  const e = get(...ref.split('/'));
  let c = e.center || (e.lat ? e : null);
  if (!c && e.geometry) {
    const g = e.geometry.length > 1 && same(e.geometry[0], e.geometry.at(-1)) ? e.geometry.slice(0, -1) : e.geometry;
    c = { lon: g.reduce((s, p) => s + p.lon, 0) / g.length, lat: g.reduce((s, p) => s + p.lat, 0) / g.length };
  }
  if (!c) c = { lat: (e.bounds.minlat + e.bounds.maxlat) / 2, lon: (e.bounds.minlon + e.bounds.maxlon) / 2 };
  features.push({ type: 'Feature', properties: { name, kind, osm: [ref], ...props }, geometry: { type: 'Point', coordinates: [+c.lon.toFixed(5), +c.lat.toFixed(5)] } });
}
const geomOf = (e) => e.geometry || e.members?.flatMap((m) => m.geometry || []) || [];
const refs = (test, types = ['way']) => [...elements.values()]
  .filter((e) => types.includes(e.type) && hasGeom(e) && test(e.tags || {}) && inView(geomOf(e)))
  .map((e) => `${e.type}/${e.id}`);
const named = (re, test = () => true) => refs((t) => re.test(t.name || '') && 'highway' in t && test(t));

// The old lines to test a road against: the 1895 roads and lanes, and the
// streets of the 1863 borough, on today's map.
const oldSegs = [];
for (const r of readLayer('road1895')) if (/^(ROAD|LANE)$/.test(r.props.TYPE)) for (const p of r.parts) { const q = p.map(toWgs84); for (let i = 1; i < q.length; i++) oldSegs.push([q[i - 1], q[i]]); }
for (const r of readLayer('street63')) for (const p of r.parts) { const q = p.map(toWgs84); for (let i = 1; i < q.length; i++) oldSegs.push([q[i - 1], q[i]]); }
function segDist([x, y], [[ax, ay], [bx, by]]) {
  const px = (x - ax) * kx, py = (y - ay) * ky, dx = (bx - ax) * kx, dy = (by - ay) * ky, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, (px * dx + py * dy) / L)) : 0;
  return Math.hypot(px - t * dx, py - t * dy);
}
function onOld(refList) {
  let near = 0, all = 0;
  for (const g of wayGeoms(refList)) for (let i = 1; i < g.length; i++) {
    const a = g[i - 1], b = g[i], L = Math.hypot((b.lon - a.lon) * kx, (b.lat - a.lat) * ky);
    for (let k = 0.5; k < Math.max(1, L / 20); k++) {
      const f = Math.min(1, k / Math.max(1, L / 20)), p = [a.lon + f * (b.lon - a.lon), a.lat + f * (b.lat - a.lat)];
      if (p[0] < BOX.w || p[0] > BOX.e || p[1] < BOX.s || p[1] > BOX.n) continue;
      const l = L / Math.max(1, Math.ceil(L / 20));
      all += l;
      if (oldSegs.some((s) => segDist(p, s) < 20)) near += l;
    }
  }
  return all ? +(near / all).toFixed(2) : 0;
}
function road(name, kind, refList, props = {}) {
  line(name, kind, refList, { on_1895_road: onOld(refList), ...props });
}
const w = (...ids) => ids.map((i) => `way/${i}`);
const n = (...ids) => ids.map((i) => `node/${i}`);

// --- Roads of 1863 that today's roads follow (topography.md, "Roads").
road('Chambersburg Pike (US 30 west; Chambersburg Street in town)', 'road-1863', named(/^Chambersburg (Road|Street)$/));
road('Hagerstown or Fairfield Road (PA 116 west; West Middle Street in town)', 'road-1863', named(/^(Fairfield Road|West Middle Street)$/));
road('Mummasburg Road', 'road-1863', named(/^Mummasburg (Road|Street)$/));
road('Carlisle Road (PA 34, Biglerville Road; Carlisle Street in town)', 'road-1863', named(/^(Biglerville Road|Carlisle Street)$/));
road('Harrisburg or Heidlersburg Road (Old Harrisburg Road, US 15 Business)', 'road-1863', named(/^(Old Harrisburg Road|Harrisburg Street)$/));
road('York Pike (US 30 east; York Street in town)', 'road-1863', named(/^York (Road|Street)$/));
road('Hanover Road (PA 116 east; Hanover Street)', 'road-1863', named(/^Hanover (Road|Street)$/));
road('Baltimore Pike (PA 97; Baltimore Street in town)', 'road-1863', named(/^Baltimore (Pike|Street)$/));
road('Taneytown Road (PA 134; South Washington Street in town)', 'road-1863', named(/^(Taneytown Road|South Washington Street)$/));
road('Emmitsburg Road (US 15 Business; Steinwehr Avenue at the town end)', 'road-1863', named(/^(Emmitsburg Road|Steinwehr Avenue)$/));
road('Wheatfield Road (laid out about 1829)', 'road-1863', named(/^Wheatfield Road$/));
road('Millerstown Road (the Wheatfield Road\'s line west of the Emmitsburg Road)', 'road-1863', named(/^Millerstown Road$/));
road('Granite Schoolhouse Lane', 'road-1863', named(/^Granite Schoolhouse Lane$/));
road('McAllister\'s Mill road', 'road-1863', named(/^McCallister Mill Road$/));
road('Herr\'s Ridge Road', 'road-1863', named(/^Herrs Ridge Road$/));
road('Black Horse Tavern Road', 'road-1863', named(/^Black ?[Hh]orse Tavern Road$/));
road('Low Dutch Road', 'road-1863', named(/^Low Dutch Road$/));
road('Hunterstown Road', 'road-1863', named(/^Hunterstown Road$/));
road('Old Mill Road (Herr Ridge to Willoughby Run)', 'road-1863', named(/^Old Mill Road$/));
road('Rose Farm Lane', 'lane-1863', named(/^Rose Farm Lane$/));
road('Bushman and Slyder farm lanes', 'lane-1863', named(/^(Bushman|Slyder) Farm Lane$/));
// The town's streets of 1863 that keep their line (street63; topography.md, "The town").
road('Streets of the 1863 borough that keep their line', 'street-1863', named(/^((North|South|East|West) )?(High|Middle|Water|Stratton|Washington|Franklin|Railroad|Stevens) Street$|^(West Street|Liberty Street|Breckenridge Street|Lincoln Square)$/));
// Park avenues and later roads (not 1863): for the reader, not to draw.
road('Park avenues (1880s-1930s, not 1863)', 'road-later', named(/Avenue( North| South)?$/, (t) => !/^(Steinwehr|West Lincoln|East Lincoln|Buford)/.test(t.name) && t.highway !== 'residential'));

// --- The railroad of 1863 and the unfinished line west of town.
line('Gettysburg Railroad (opened 1858): CSX Hanover Subdivision east of the station', 'railroad-1863', w(391694055));
point('Gettysburg Railroad depot (1858)', 'building-1863', 'way/453171438');
line('Unfinished railroad bed west of town (the Tapeworm grade, graded 1830s-1850s, no track in 1863; CSX line since 1884): through the railroad cuts', 'railroad-cut-1863', w(1078695840, 1078695841));
point('Railroad cut (the middle cut, between McPherson\'s and Seminary Ridges)', 'place', 'node/6689858736');
line('Gettysburg and Northern line (1884) north from the cut', 'modern-rail', w(96575913, 11798201, 369320739, 369320745, 369320748, 369320742, 11798456, 11798594));
line('Round Top Branch (1884, abandoned): its banks and cuts cross Cemetery Ridge and Plum Run', 'modern-rail', w(96575925, 1117498844, 1117498845, 1117498846, 1117498847));

// --- Streams.
for (const [nm, re] of [['Willoughby Run', /^Willoughby Run$/], ['Plum Run', /^Plum Run$/], ['Rock Creek', /^Rock Creek$/], ['Stevens Run', /^Stevens Run$/],
  ['Marsh Creek', /^Marsh Creek$/], ['Spangler Spring Run', /^Spangler Spring Run$/], ['Rose Run', /^Rose Run$/], ['Pitzer Run', /^Pitzer Run$/],
  ['Guinn Run', /^Guinn Run$/], ['White Run', /^White Run$/], ['Winebrenner Run', /^Winebrenner Run$/], ['Jones Bridge Run', /^Jones Bridge Run$/],
  ['Blocher\'s Run', /^Blocher's Run$/], ['Benner Run', /^Benner Run$/]]) {
  line(nm, 'stream', refs((t) => re.test(t.name || '') && 'waterway' in t));
}
line('Unnamed streams in view', 'stream', refs((t) => !t.name && /^(stream|ditch|drain)$/.test(t.waterway || '')));

// --- Hills, ridges and named ground (OSM nodes; heights in topography.md are from dem.mjs).
point('Oak Hill', 'hill', 'node/7444880127');
point('Oak Ridge', 'hill', 'node/7513892469');
point('Barlow\'s Knoll (Blocher\'s Knoll in 1863)', 'hill', 'node/6691720115');
point('McPherson\'s Ridge', 'hill', 'node/7513197994');
point('Herr Ridge', 'hill', 'node/7513860163');
point('Seminary Ridge', 'hill', 'node/7513197993');
point('Warfield Ridge', 'hill', 'node/7519098224');
point('Cemetery Hill', 'hill', 'node/7246028638');
point('East Cemetery Hill', 'hill', 'node/7246028639');
point('Cemetery Ridge', 'hill', 'node/9507120696');
point('Culp\'s Hill', 'hill', 'node/7244933702');
point('Stevens\' Knoll (McKnight\'s Hill)', 'hill', 'node/7428824538');
point('Wolf\'s Hill', 'hill', 'node/7276091728');
point('Benner\'s Hill', 'hill', 'node/357276670');
point('Powers Hill', 'hill', 'node/357305082');
point('Little Round Top', 'hill', 'node/6683539569');
point('Big Round Top', 'hill', 'node/7128731210');
point('Houck\'s Ridge', 'hill', 'node/6681791222');
point('Stony Hill', 'hill', 'node/7252138427');
point('Bushman\'s Hill', 'hill', 'node/7509981430');
point('Devil\'s Den', 'place', 'node/6681736227');
point('Slaughter Pen', 'place', 'node/6681791211');
point('Valley of Death (Plum Run valley)', 'place', 'node/6681791217');
point('Triangular Field', 'place', 'node/4497393890');
point('The Wheatfield', 'place', 'node/6684237369');
point('The Peach Orchard', 'place', 'node/7449851196');
area('Sherfy\'s Peach Orchard (as replanted)', 'orchard-now', w(711005299));
point('The Angle (OSM "Bloody Angle")', 'place', 'node/6682212382');
point('High Water Mark', 'place', 'node/6689570923');
area('The Copse of Trees (as kept today)', 'woods-now', w(794649329));
point('Ziegler\'s Grove', 'place', 'node/4497323192');
point('Spangler\'s Spring', 'place', 'node/7444940183');
point('McAllister\'s Mill (site)', 'place', 'node/7334198716');
point('Herr Tavern', 'building-1863', 'node/7500210216');
point('Iverson\'s Pits', 'place', 'node/6691429286');

// --- Buildings that stood in 1863 (the park's bldghist layer names them; these are their OSM outlines).
for (const [nm, ref] of [
  ['Lydia Leister house (Meade\'s headquarters)', 'way/710678007'], ['Abraham Bryan house', 'way/451707950'], ['Abraham Bryan barn', 'way/453139006'],
  ['Nicholas Codori house', 'way/779833688'], ['Nicholas Codori barn', 'way/779833686'], ['Abraham Trostle house', 'way/779244444'], ['Abraham Trostle barn', 'way/779244442'],
  ['George Rose house', 'way/453156093'], ['Joseph Sherfy house', 'way/453157380'], ['Sherfy barn (rebuilt; the 1863 barn burned 3 July)', 'way/710894139'],
  ['Daniel Klingel house', 'way/451797629'], ['Henry Spangler barn (rebuilt; the 1863 barn burned)', 'way/300102521'], ['Jacob Hummelbaugh house', 'way/710675406'],
  ['George Weikert house', 'way/776823596'], ['George Weikert barn', 'way/776823594'], ['John T. Weikert farm site (house rebuilt after 1869; OSM "John Weikert Farm House")', 'way/453164455'],
  ['John Slyder barn', 'way/762911194'], ['Michael Bushman house', 'way/453167592'], ['Michael Bushman barn', 'way/453167593'],
  ['Edward McPherson barn', 'way/711545174'], ['Henry Culp farm house', 'way/453153500'], ['John Blocher house', 'way/803237228'], ['McLean barn', 'way/722396440'],
  ['Lutheran Theological Seminary, Old Dorm (Schmucker Hall, 1832)', 'way/711547741'], ['Mary Thompson house (Lee\'s headquarters)', 'way/711547735'],
  ['Samuel Simon Schmucker house', 'way/783196848'], ['Pennsylvania College, Pennsylvania Hall (1837)', 'way/777729852'],
  ['Evergreen Cemetery gatehouse (1855)', 'way/778778066'], ['Adams County Courthouse (1859)', 'way/776604892'], ['David Wills house', 'way/803578269'],
  ['Christ Lutheran Church', 'way/369320729'], ['Presbyterian Church', 'way/969448197'], ['Jennie Wade (McClellan) house', 'way/369365253'],
  ['Shriver house', 'way/451729114'], ['George George house', 'way/817733957'], ['Old Academy building', 'way/711548408'],
  ['James Warfield house', 'way/710894171'], ['Wentz house ruin', 'way/762935617'], ['Ephraim Whisler house', 'way/784146826'],
  ['Francis Bream\'s Black Horse Tavern', 'way/801840370'],
]) point(nm, 'building-1863', ref);
area('Evergreen Cemetery (1854)', 'cemetery-1863', w(131108964));
area('Soldiers\' National Cemetery (November 1863: not there in July)', 'later', w(131108963));
point('Lincoln Square (the Diamond)', 'square-1863', 'way/298953822');

// --- Today's woods, orchards and fields, to set beside 1863's (nps-1863.geojson).
area('Woods today in view', 'woods-now', refs((t) => t.natural === 'wood' || t.landuse === 'forest', ['way', 'relation']));
area('Scrub today in view', 'scrub-now', refs((t) => t.natural === 'scrub', ['way', 'relation']));
area('Orchards today in view', 'orchard-now', refs((t) => t.landuse === 'orchard', ['way', 'relation']));

// --- Modern works to leave out of the relief (topography.md, "Modern works").
area('Valley Quarries (a pit of about 38 ha by Rock Creek, south-east of Powers Hill)', 'modern', refs((t) => t.landuse === 'quarry', ['way', 'relation']));
area('Quarry Pond north of the railroad cut (a flooded quarry on Oak Ridge\'s south slope)', 'modern', w(711545181));
line('US 15 bypass and its ramps (1960s-70s, on banks and in cuttings)', 'modern-road', refs((t) => /^motorway/.test(t.highway || '')));
area('Built-up, retail and industrial land in view', 'modern',
  refs((t) => /^(residential|industrial|commercial|retail|construction|railway)$/.test(t.landuse || ''), ['way', 'relation']));
area('Big modern buildings in view (over about 1,500 m²)', 'modern', refs((t) => {
  if (!t.building || t.historic) return false;
  return true;
}).filter((r) => {
  const g = get(...r.split('/')).geometry || [];
  let a = 0;
  for (let i = 0, j = g.length - 1; i < g.length; j = i++) a += (g[j].lon * kx) * (g[i].lat * ky) - (g[i].lon * kx) * (g[j].lat * ky);
  return Math.abs(a) / 2 > 1500;
}));
area('Stadiums, sports grounds and golf courses in view', 'modern', refs((t) => /^(stadium|golf_course|sports_centre)$/.test(t.leisure || ''), ['way', 'relation']));
area('Ponds, basins and reservoirs in view (dug, with banks)', 'modern',
  refs((t) => /^(pond|basin|reservoir|wastewater)$/.test(t.water || '') || t.landuse === 'basin' || t.landuse === 'reservoir', ['way', 'relation']));
area('Wastewater plants in view', 'modern', refs((t) => t.man_made === 'wastewater_plant', ['way', 'relation']));
point('Museum and Visitor Center (2008)', 'modern', 'way/722827733');
point('Cyclorama building (1962, demolished 2013: its site is regraded)', 'modern', 'way/299890831');
for (const [nm, ref] of [['Oak Ridge observation tower', 'way/711733739'], ['Culp\'s Hill tower', 'way/776492922'], ['Longstreet (Pitzer\'s woods) tower', 'way/711037074']]) point(nm, 'modern', ref);

console.log(JSON.stringify({ type: 'FeatureCollection', features }, null, 0).replace(/\},\{"type":"Feature"/g, '},\n{"type":"Feature"'));
