// Checks battle.yaml for what the build cannot: opposing units close but
// neither engaged, moves between track points faster than a man runs, and events far from the
// person they happen to. Prints each; none under a heading is clean.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { kx as KX, ky as KY } from './dem.mjs';
const b = parse(readFileSync(new URL('../battle.yaml', import.meta.url), 'utf8'));
const m = (t) => { const s = String(t), [h, mi] = s.slice(11, 16).split(':'); return (+s.slice(8, 10) - 1) * 1440 + +h * 60 + +mi; };
const pos = (u, t) => { const tr = u.track; if (t < m(tr[0].t)) return null; let i = 0; while (i < tr.length - 1 && m(tr[i + 1].t) <= t) i++; const a = tr[i], c = tr[i + 1];
  if (!c) return { x: a.at[0], y: a.at[1], s: a.state }; const f = (t - m(a.t)) / (m(c.t) - m(a.t)); return { x: a.at[0] + (c.at[0] - a.at[0]) * f, y: a.at[1] + (c.at[1] - a.at[1]) * f, s: a.state }; };
const hm = (t) => `${(t / 1440 | 0) + 1} July ${String((t % 1440) / 60 | 0).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
const close = new Map();
for (let t = m(b.start); t <= m(b.end); t += 2) for (const u of b.units) for (const v of b.units) {
  if (u.side === v.side || u.type === 'artillery' && v.type === 'artillery') continue;

  const p = pos(u, t), q = pos(v, t); if (!p || !q) continue;
  if ([p.s, q.s].some((s) => s === 'engaged' || s === 'routed' || s === 'destroyed' || s === 'gone')) continue;
  const d = Math.hypot((p.x - q.x) * KX, (p.y - q.y) * KY);
  if (d < 120) { const k = `${u.id} × ${v.id}`; const c = close.get(k); if (!c || d < c.d) close.set(k, { d: Math.round(d), t: hm(t), s: p.s + '/' + q.s }); }
}
console.log('opposing units within 120 m, neither engaged:'); for (const [k, v] of close) console.log(' ', k, v);
console.log('fast moves between track points (m/min > 250):');
for (const u of b.units) for (let i = 1; i < u.track.length; i++) { const a = u.track[i - 1], c = u.track[i]; const d = Math.hypot((c.at[0] - a.at[0]) * KX, (c.at[1] - a.at[1]) * KY), dt = m(c.t) - m(a.t); if (d / Math.max(dt, 0.5) > 250) console.log(' ', u.id, String(a.t).slice(8), '→', String(c.t).slice(8), Math.round(d), 'm', dt, 'min'); }
console.log('events more than 120 m from their person:');
const unitAt = (id, t) => pos(b.units.find((u) => u.id === id), t);
const personAt = (p, t) => { const tr = p.track; let i = 0; while (i < tr.length - 1 && m(tr[i + 1].t) <= t) i++;
  const P = (k, tt) => k.with ? unitAt(k.with, tt) : { x: k.at[0], y: k.at[1] };
  const a = tr[i], c = tr[i + 1]; if (t < m(a.t)) return null; if (!c || a.with) return P(a, t);
  const pa = P(a, m(a.t)), pc = P(c, m(c.t)); const f = (t - m(a.t)) / (m(c.t) - m(a.t)); return { x: pa.x + (pc.x - pa.x) * f, y: pa.y + (pc.y - pa.y) * f }; };
for (const p of b.people) for (const e of p.events || []) { if (!e.at) continue; const q = personAt(p, m(e.t)); if (!q) { console.log(' ', p.id, String(e.t).slice(8), 'not yet on the field'); continue; }
  const d = Math.hypot((q.x - e.at[0]) * KX, (q.y - e.at[1]) * KY); if (d > 120) console.log(' ', p.id, String(e.t).slice(8), e.kind, Math.round(d), 'm'); }
