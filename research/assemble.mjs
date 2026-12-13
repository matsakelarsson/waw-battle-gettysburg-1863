// Writes battle.yaml: battle.in.yaml with @@AREAS@@, @@FEATURES@@ and
// @@EXCLUDES@@ filled in from geometry.mjs (the 1863 cover, fences, roads,
// streams and town of the park's GIS; topography.md 3-9) and the units from
// units.mjs, put before the people.
// Needs downloads/ (fetch.sh) and the elevation tile in .terrain-cache/.
//   node research/assemble.mjs && npm run tracks   (research/check-allow.txt)
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const run = (f) => execFileSync('node', [fileURLToPath(here(f))], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'inherit'] });
writeFileSync(here('downloads/geometry.yaml'), run('geometry.mjs'));
const geo = readFileSync(here('downloads/geometry.yaml'), 'utf8').split('\n');
/** The shapes of geometry.yaml as { group, name, s } (s: the flow-style list). */
const shapes = [];
for (let i = 0; i < geo.length; i += 2) {
  const m = /^# ([^:]+): ?(.*)$/.exec(geo[i]);
  if (m) shapes.push({ group: m[1], name: m[2], s: geo[i + 1] });
}
const group = (g) => shapes.filter((x) => x.group === g);
const q = JSON.stringify;
/** Shapes of one group gathered by name, in first-seen order: [name, [s…]]. */
const byName = (g) => { const m = new Map(); for (const x of group(g)) { if (!m.has(x.name)) m.set(x.name, []); m.get(x.name).push(x.s); } return [...m]; };
const many = (list) => `[${list.join(', ')}]`;
const GIS = 'NPS Gettysburg GIS, 1863 layers (notes/nps-1863.geojson)';

// ---- Ground areas (topography.md 5, 6, 11).
const WOODS_TEXT = {
  "Herbst's woods": "An 18-acre woodlot across both crests of McPherson's Ridge, 'thinly studded with trees of a large growth' (Campbell 2004, p. 43): open enough to fight through.",
  'Rose woods': "About 51 acres round the west, south and east sides of the Wheatfield, 'largely free of undergrowth, numerous rocks and boulders' (Campbell 2004, p. 45).",
  'Copse of trees': 'A small clump of trees on Cemetery Ridge, the mark the attack of 3 July was aimed at (Tilberg and Pfanz, 6J). The trees there now are younger.',
  "Ziegler's Grove": "A grove on the north end of Cemetery Ridge, 'a prominent feature of the battle area' (Tilberg and Pfanz, 6I).",
  "Culp's Hill woods": 'Woods over the whole of the rocky hill: cover for the breastworks of 2-3 July.',
};
const areas = [];
for (const [name, ss] of byName('woods')) {
  const text = WOODS_TEXT[name] || "Woods of 1863: most woodlots were 'carefully managed', open and without underbrush, of large trees; those along the streams were not (Campbell 2004, pp. 43-44, 87).";
  const label = name === 'Copse of trees' ? ', aliases: ["copse of trees", "the copse"]' : name === "Herbst's woods" ? ', aliases: ["McPherson\'s woods"]' : '';
  if (name) areas.push(`      - { kind: woods, name: ${q(name)}${label}, polygons: ${many(ss)}, text: ${q(text)}, source: ${q(`${GIS}: cover63, woods`)} }`);
  else for (const s of ss) areas.push(`      - { kind: woods, polygon: ${s}, text: ${q(text)}, source: ${q(`${GIS}: cover63, woods`)} }`);
}
for (const [name, ss] of byName('orchard')) {
  if (name === 'Peach Orchard') areas.push(`      - { kind: gardens, name: Peach Orchard, label: "Peach Orchard", aliases: ["peach orchard"], polygons: ${many(ss)}, text: "Joseph Sherfy's peach orchard, in two parts: about 4 acres of grown trees south of the Wheatfield road and about 6 acres of three-year-old trees north of it (Campbell 2004, p. 52). The salient of Sickles's line on 2 July.", source: ${q(`${GIS}: cover63 271 and 259`)} }`);
  else for (const s of ss) areas.push(`      - { kind: gardens, polygon: ${s}, text: "An orchard: nearly every farm had a small apple or peach orchard (Gettysburg landscape CLI 2025, p. 25).", source: ${q(`${GIS}: cover63, orchard`)} }`);
}
for (const x of group('thicket')) areas.push(`      - { kind: heath, polygon: ${x.s}, text: "Thicket and rock: where woods had lately been cut or boulders kept the plough out, scrub grew (Campbell 2004, p. 87).", source: ${q(`${GIS}: cover63, other`)}, estimate: true, why: "The layer calls these only 'other'; read as thicket and rough ground (topography.md 5)" }`);
const WHEAT = {
  'The Wheatfield': ['The Wheatfield', '["the Wheatfield", "wheat-field", "Wheatfield"]', "George Rose's field of about 20 acres, ripe wheat standing: 'a large wheat-field was seen. In rear of the wheat-field … was the enemy's main line of battle' (Kershaw, OR 27.2, p. 368). It changed hands again and again on 2 July and was trampled flat."],
  "Wheat on McPherson's Ridge": ["Wheat on McPherson's Ridge", '[]', "'The field was covered with wheat … heads of rebels bobbing up and down on the north side of the wheat' (the 147th New York, 1 July, in Campbell 2004, p. 31)."],
  'Wheat at the Bliss farm': ['Wheat at the Bliss farm', '[]', "'the standing grain afforded considerable protection from view' (the 14th Connecticut's skirmishers, 3 July, in Campbell 2004, p. 32)."],
};
for (const [name, ss] of byName('wheat')) {
  const [label, aliases, text] = WHEAT[name];
  areas.push(`      - { kind: winter-grain, name: ${q(name)}, label: ${q(label)}, aliases: ${aliases}, polygons: ${many(ss)}, text: ${q(text)}, source: "Field limits from the 1863 fences (fenall63), the crop from the sources", estimate: true, why: "Which fences bounded the crop is an estimate" }`);
}
for (const [name, ss] of byName('corn')) areas.push(`      - { kind: ploughland, name: ${q(name)}, polygons: ${many(ss)}, text: "Young corn: the ground on Cemetery Hill 'is reputed to have contained a cornfield' (Tilberg and Pfanz, 6H). Corn in early July did not hinder troops.", source: "Field limits from the 1863 fences (fenall63)", estimate: true, why: "Reputed, and its limits estimated" }`);
for (const [name, ss] of byName('meadow')) areas.push(`      - { kind: meadow, name: ${q(name)}, polygons: ${many(ss)}, text: "Wet meadow along the run, mown for hay.", source: "The stream's course with a strip either side (research/geometry.mjs); LRT CLI 2020; Pickett's Charge CLI", estimate: true, why: "Its width is a guess" }`);
for (const [, ss] of byName('marsh')) areas.push(`      - { kind: marsh, name: "Plum Run bottom", aliases: ["Valley of Death"], polygons: ${many(ss)}, text: "Plum Run's 'bogs or swamps' and thickets slowed troops (LRT CLI 2020, p. 48). The ground between Devil's Den and Little Round Top was called the Valley of Death after the battle.", source: "The run's course with a strip either side (research/geometry.mjs)", estimate: true, why: "Its extent is a guess" }`);
for (const [name, ss] of byName('cemetery')) areas.push(`      - { kind: gardens, name: ${q(name)}, label: ${q(name)}, polygons: ${many(ss)}, text: "The town's cemetery on Cemetery Hill, laid out in 1854, with its brick gatehouse of 1855: graves, stones and iron fences among the guns of 1-3 July.", source: ${q(`${GIS}: the cemetery's 1863 fence`)} }`);

// ---- Features (topography.md 3, 4, 7, 8).
const features = [];
for (const x of group('wall')) features.push(`    - { kind: wall, name: ${q(x.name)}, aliases: ["the Angle", "Angle"], line: ${x.s}, text: "A low stone wall along the west face of Cemetery Ridge, turning east and north again at the Angle towards the Bryan farm: the Philadelphia Brigade's line on 3 July.", source: "Tilberg and Pfanz 6I, 7I; the 1863 fences (fenall63)" }`);
features.push(`    - { kind: fence, name: "Fences of 1863", named: false, lines: ${many(group('fence').map((x) => x.s))}, text: "Nearly every field was fenced: Virginia worm fences of about seven rails, post and rail, stone walls (Campbell 2004, pp. 59-61). The Emmitsburg road had 'two stout post and plank fences. This was a very great obstruction to us' (Shepard, in Campbell 2004, p. 7). Their kinds are not known one by one.", source: ${q(`${GIS}: fenall63`)} }`);
features.push(`    - { kind: earthwork, name: "Breastworks", named: false, lines: ${many(group('breastwork').map((x) => x.s))}, from: "1863-07-02T06:00", text: "Log and earth breastworks, most on Culp's Hill: 'By 12 o'clock we had a good cover for the men' (Greene, OR 27.1, p. 856).", source: ${q(`${GIS}: breastworks`)}, estimate: true, why: "When each was built is not known; drawn from the morning of 2 July" }`);
const ROAD_TEXT = { 'Emmitsburg Road': "The road south-west to Emmitsburg, 'lined on both sides with five-rail-high post and rail fences' (Campbell 2004, p. 7)." };
for (const kind of ['road', 'track']) for (const [name, ss] of byName(kind)) {
  const shape = ss.length > 1 ? `lines: ${many(ss)}` : `line: ${ss[0]}`;
  features.push(`    - { kind: ${kind}, name: ${q(name)}, ${shape}${ROAD_TEXT[name] ? `, text: ${q(ROAD_TEXT[name])}` : ''}, source: "Today's road on its 1863 line (OpenStreetMap; topography.md 3)" }`);
}
for (const x of group('railroad')) features.push(`    - { kind: earthwork, name: ${q(x.name)}, line: ${x.s}, text: "The Gettysburg Railroad, reaching the town from the east since 1858, on an embankment over Rock Creek's flat; its depot on Carlisle Street.", source: "Campbell 2004, p. 15; rail1863 (NPS GIS)" }`);
for (const x of group('railroad-bed')) features.push(`    - { kind: track, name: ${q(x.name)}, aliases: ["railroad bed"], line: ${x.s}, text: "The graded bed of an unfinished line west of the town, without track, 'being used as a wagon road' (Campbell 2004, p. 15), in cuts through the ridges.", source: "Campbell 2004, p. 15; rail1863 (NPS GIS)" }`);
for (const [name, ss] of byName('stream')) features.push(`    - { kind: stream, name: ${q(name)}, ${ss.length > 1 ? `lines: ${many(ss)}` : `line: ${ss[0]}`}, source: "OpenStreetMap; the 1863 courses (NPS GIS stream) agree (topography.md 4)" }`);
for (const x of group('street')) features.push(`    - { kind: street, line: ${x.s}, source: ${q(`${GIS}: street63`)} }`);
for (const x of group('block')) features.push(`    - { kind: block, settlement: Gettysburg, polygon: ${x.s}, source: ${q(`${GIS}: street63, the blocks between the streets`)} }`);

const excludes = shapes.filter((x) => x.group.startsWith('exclude')).map((x) => {
  const w = /^exclude-line (\d+)$/.exec(x.group);
  const why = 'A modern work, left out of the relief and filled in from the ground round it (topography.md 9)';
  return w ? `      - { name: ${q(x.name)}, line: ${x.s}, width_m: ${w[1]}, source: "OpenStreetMap (notes/osm-features.geojson)", why: ${q(why)} }`
    : `      - { name: ${q(x.name)}, polygon: ${x.s}, source: "OpenStreetMap (notes/osm-features.geojson)", why: ${q(why)} }`;
});

let s = readFileSync(here('battle.in.yaml'), 'utf8');
for (const [k, v] of [['EXCLUDES', excludes], ['AREAS', areas], ['FEATURES', features]]) {
  if (!s.includes(`@@${k}@@`)) throw new Error(`battle.in.yaml has no @@${k}@@`);
  s = s.replace(`@@${k}@@`, () => v.join('\n'));
}
if (/@@[^@]+@@/.test(s)) throw new Error(`an unknown placeholder: ${/@@[^@]+@@/.exec(s)[0]}`);
const units = run('units.mjs').trimEnd();
if (!s.includes('\npeople:\n')) throw new Error('battle.in.yaml has no people: the units go before them');
s = s.replace('\npeople:\n', () => `\nunits:\n${units}\n\npeople:\n`);
writeFileSync(here('../battle.yaml'), s);
console.log('written', s.split('\n').length, 'lines');
