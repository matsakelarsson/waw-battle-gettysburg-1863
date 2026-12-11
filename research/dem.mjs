// Today's surface round Gettysburg (Copernicus GLO-30, the DEM tools/terrain.mjs
// uses), to find the heights and sample profiles for notes/topography.md. The
// whole field lies in one 1° tile (N39 W078), fetched into .terrain-cache/ by
// fetch.d/topography.sh, or here if missing; tools/terrain.mjs then reuses it.
//   node research/dem.mjs at lon,lat [lon,lat …]         height at each point
//   node research/dem.mjs top lon,lat radius_m [label]    highest cell within radius_m
//   node research/dem.mjs low lon,lat radius_m [label]    lowest cell within radius_m
//   node research/dem.mjs line lon,lat lon,lat [step_m]   heights along a line
//   --bare (anywhere): read USGS 3DEP bare earth instead (lidar, trees and
//   buildings taken off; downloads/topo-3dep-bare-earth.tif, about 10 m cells,
//   fetched by fetch.d/topography.sh), to see how far GLO-30 reads the canopy.
// The DEM is a surface model (tops of buildings, the US-15 banks and the
// quarries) with a vertical error of a few metres. Here it reads close to bare
// earth even in woods: 1-4 m above 3DEP on Culp's Hill, Big Round Top and
// Herbst's woods, 7 m on Wolf's Hill (topography.md 10).
import { fileURLToPath } from 'node:url';
import { fromFile } from 'geotiff';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const cache = fileURLToPath(new URL('../.terrain-cache/', import.meta.url));
const tileName = (lon) => `Copernicus_DSM_COG_10_N39_00_W${String(-lon).padStart(3, '0')}_00_DEM`;
const tiles = {};

async function tile(lonDeg) {
  if (tiles[lonDeg]) return tiles[lonDeg];
  const name = tileName(lonDeg), file = `${cache}${name}.tif`;
  if (!existsSync(file)) {
    mkdirSync(cache, { recursive: true });
    const url = `https://copernicus-dem-30m.s3.amazonaws.com/${name}/${name}.tif`;
    console.error(`downloading ${url}`);
    const res = await fetch(url, { headers: { 'User-Agent': 'battle-map-research/1.0' } });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const img = await (await fromFile(file)).getImage();
  const [w0, , , n0] = img.getBoundingBox(), [rx, ry] = img.getResolution();
  const data = await img.readRasters({ interleave: true });
  return (tiles[lonDeg] = { w0, n0, rx, ry, W: img.getWidth(), data });
}

let bare;
export async function bareHeight(lon, lat) {
  if (!bare) {
    const img = await (await fromFile(fileURLToPath(new URL('downloads/topo-3dep-bare-earth.tif', import.meta.url)))).getImage();
    const [w0, , , n0] = img.getBoundingBox(), [rx, ry] = img.getResolution();
    bare = { w0, n0, rx, ry, W: img.getWidth(), H: img.getHeight(), data: await img.readRasters({ interleave: true }) };
  }
  const i = Math.round((lon - bare.w0) / bare.rx), j = Math.round((lat - bare.n0) / bare.ry);
  if (i < 0 || j < 0 || i >= bare.W || j >= bare.H) throw new Error(`${lon},${lat} is outside the 3DEP extract`);
  return bare.data[j * bare.W + i];
}

export async function surfaceHeight(lon, lat) {
  if (Math.floor(lat) !== 39) throw new Error(`${lat} is outside the N39 tile`);
  const t = await tile(Math.floor(lon));
  const i = Math.round((lon - t.w0) / t.rx), j = Math.round((lat - t.n0) / t.ry);
  return t.data[j * t.W + i];
}

export const kx = 85640, ky = 111030; // metres per degree at 39.8° N
const pt = (s) => s.split(',').map(Number);
const main = process.argv[1] === fileURLToPath(import.meta.url);
const argv = main ? process.argv.slice(2) : [];
const useBare = argv.includes('--bare');
const [mode, ...args] = argv.filter((a) => a !== '--bare');
export const height = (lon, lat) => (useBare ? bareHeight(lon, lat) : surfaceHeight(lon, lat));

async function extreme(sign) {
  const [lon0, lat0] = pt(args[0]), r = +args[1];
  let best = [-1e9, 0, 0];
  for (let dy = -r; dy <= r; dy += 15) for (let dx = -r; dx <= r; dx += 15) {
    if (dx * dx + dy * dy > r * r) continue;
    const lon = lon0 + dx / kx, lat = lat0 + dy / ky, h = sign * await height(lon, lat);
    if (h > best[0]) best = [h, lon, lat];
  }
  console.log(`${args[2] || ''}\t${best[1].toFixed(5)},${best[2].toFixed(5)}\t${(sign * best[0]).toFixed(1)} m`);
}

if (!main) {
  // imported for height()
} else if (mode === 'at') {
  for (const a of args) { const [lon, lat] = pt(a); console.log(lon.toFixed(5), lat.toFixed(5), (await height(lon, lat)).toFixed(1)); }
} else if (mode === 'top') {
  await extreme(1);
} else if (mode === 'low') {
  await extreme(-1);
} else if (mode === 'line') {
  const a = pt(args[0]), b = pt(args[1]), step = +(args[2] || 50);
  const L = Math.hypot((b[0] - a[0]) * kx, (b[1] - a[1]) * ky), n = Math.max(1, Math.round(L / step));
  for (let k = 0; k <= n; k++) {
    const f = k / n, lon = a[0] + f * (b[0] - a[0]), lat = a[1] + f * (b[1] - a[1]);
    console.log(String(Math.round(f * L)).padStart(5), lon.toFixed(5), lat.toFixed(5), (await height(lon, lat)).toFixed(1));
  }
} else {
  console.error('usage: node research/dem.mjs at|top|low|line …');
  process.exit(1);
}
