import { Card, ramp7, mix, rng, pixelName, shortHash, fmt, num, wrap, iconSvg, icon, textW } from './lib.mjs';

export const FULL = 1280;
export const HALF = 630;

// ---------- 1. Header ----------
export function header(cfg, th, sample) {
  const c = new Card(FULL, 400, th, `${cfg.name}, ${cfg.role}`);
  const r7 = ramp7(th), rand = rng(7);
  const { cells, cols } = pixelName(cfg.name);
  const [gx, gy, gp, GC, GR] = [40, 40, 17, 70, 11];
  const c0 = 2, r0 = 2;
  for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) {
    const on = cells.has(`${x - c0},${y - r0}`);
    const base = r7[Math.floor(rand() ** 2.2 * 4)]; // random contribution graph, mostly pale
    const px = gx + x * gp, py = gy + y * gp;
    if (on) {
      c.add(`<rect x="${px}" y="${py}" width="14.5" height="14.5" rx="3" fill="${r7[6]}" class="lit" style="--b:${base};--a:${r7[6]};animation-delay:${num(0.9 + (x - c0) * 0.06)}s"/>`);
    } else {
      c.rect(px, py, 14.5, 14.5, { fill: base, rx: 3, cls: 'p', delay: rand() * 1.6 });
    }
  }
  c.add(`<defs><linearGradient id="sw" x1="0" x2="1"><stop offset="0" stop-color="${th.text}" stop-opacity="0"/><stop offset=".5" stop-color="${th.text}" stop-opacity=".28"/><stop offset="1" stop-color="${th.text}" stop-opacity="0"/></linearGradient></defs><rect class="sw" x="${gx}" y="${gy}" width="160" height="${GR * gp}" fill="url(#sw)"/>`);
  const lines = wrap(cfg.role, 22, 1190);
  lines.forEach((l, i) => c.text(gx, 292 + i * 30, l, { size: 22, weight: 700, cls: 'r', delay: 3 + i * 0.2 }));
  c.text(gx, 292 + lines.length * 30 + 6, cfg.location, { size: 15, fill: th.mute, cls: 'r', delay: 3.4 });
  c.text(gx, 366, `github.com/${cfg.username}`, { size: 13, fill: th.accent, cls: 'r', delay: 3.6 });
  return c.sample(sample);
}

// ---------- Highlights ----------
export function highlights(cfg, th) {
  const c = new Card(FULL, 190, th, 'Highlights: ' + cfg.highlights.map((h) => `${h[0]} ${h[1]}`).join('; '));
  c.text(40, 50, '$ cat impact.txt', { size: 15, fill: th.mute });
  const gap = 16, w = (FULL - 80 - 3 * gap) / 4;
  cfg.highlights.forEach(([big, label], i) => {
    const x = 40 + i * (w + gap), d = 0.3 + i * 0.3;
    c.rect(x, 72, w, 96, { fill: th.tile, rx: 12, stroke: th.border, cls: 'p', delay: d });
    c.text(x + 20, 112, big, { size: 34, weight: 700, fill: th.accent, cls: 'r', delay: d + 0.2 });
    wrap(label, 12, w - 40).slice(0, 2).forEach((l, k) => c.text(x + 20, 136 + k * 17, l, { size: 12, fill: th.mute, cls: 'r', delay: d + 0.3 }));
  });
  return c;
}

// ---------- 2. About (git log --graph) ----------
export function about(cfg, th) {
  const rows = cfg.about, rowH = 58, y0 = 104;
  const c = new Card(FULL, y0 + rows.length * rowH - 10, th, 'About, as a git log');
  c.text(40, 50, '$ git log --graph --oneline', { size: 15, fill: th.mute });
  const lineH = (rows.length - 1) * rowH + 14;
  c.add(`<rect x="62" y="${y0 - 7}" width="4" height="${lineH}" rx="2" fill="${th.ramp[2]}" class="g" style="animation-delay:.3s;animation-duration:12s"/>`);
  rows.forEach((r, i) => {
    const y = y0 + i * rowH, d = 0.5 + i * 0.6;
    c.rect(57, y - 7, 14, 14, { fill: i === 0 ? th.accent : th.ramp[3], rx: 3, cls: 'p', delay: d });
    c.text(100, y + 6, shortHash(r.msg), { size: 17, fill: th.mute, cls: 'r', delay: d });
    c.text(210, y + 6, r.msg, { size: 20, cls: 'r', delay: d + 0.1 });
    if (i === 0) c.text(210 + textW(r.msg, 20) + 18, y + 6, '(HEAD -> main)', { size: 15, fill: th.accent, cls: 'r', delay: d + 0.2 });
    c.text(FULL - 40, y + 6, r.date, { size: 15, fill: th.mute, anchor: 'end', cls: 'r', delay: d + 0.1 });
  });
  return c;
}

// ---------- 3. Stack ----------
export function stack(cfg, th) {
  const per = 8, [pad, gap, th_] = [40, 12, 112];
  const tw = (FULL - 2 * pad - (per - 1) * gap) / per, rows = Math.ceil(cfg.stack.length / per);
  const c = new Card(FULL, 76 + rows * (th_ + gap) + 28, th, 'Tech stack');
  c.text(40, 50, '$ ls stack/', { size: 15, fill: th.mute });
  cfg.stack.forEach(([name, key], i) => {
    const x = pad + (i % per) * (tw + gap), y = 76 + Math.floor(i / per) * (th_ + gap);
    c.add(`<g class="f" style="animation-delay:${num(0.3 + i * 0.12)}s"><rect x="${num(x)}" y="${y}" width="${num(tw)}" height="${th_}" rx="12" fill="${th.tile}" stroke="${th.border}"/>${iconSvg(key, x + tw / 2 - 18, y + 20, 36, th.mute)}`);
    c.text(x + tw / 2, y + 90, name, { size: 13, anchor: 'middle' });
    c.add('</g>');
  });
  return c;
}

// ---------- Monthly + weekday rhythm ----------
export function monthly(cfg, th, data, sample) {
  const c = new Card(HALF, 360, th, 'Contributions per month, past year');
  c.text(32, 46, '$ git log --by-month', { size: 15, fill: th.mute });
  c.text(32, 68, 'one square is a tenth of the busiest month', { size: 12, fill: th.mute });
  const by = {};
  data.days.forEach((d) => { by[d.date.slice(0, 7)] = (by[d.date.slice(0, 7)] ?? 0) + d.count; });
  const months = Object.entries(by).slice(-12), max = Math.max(...months.map((m) => m[1]), 1), colW = (HALF - 64) / 12;
  months.forEach(([k, v], i) => {
    const n = v ? Math.max(1, Math.round((v / max) * 10)) : 0, x = 32 + i * colW + (colW - 30) / 2;
    for (let b = 0; b < n; b++) c.rect(x, 300 - (b + 1) * 20, 30, 16, { fill: th.ramp[1 + Math.min(3, Math.floor((b / 10) * 4))], rx: 4, cls: 'd', delay: 0.2 + i * 0.12 + b * 0.05 });
    c.text(x + 15, 326, MON[+k.slice(5) - 1], { size: 11, fill: th.mute, anchor: 'middle' });
  });
  return c.sample(sample);
}
export function weekdays(cfg, th, data, sample) {
  const c = new Card(HALF, 360, th, 'Contributions by weekday, past year');
  c.text(32, 46, '$ git log --by-weekday', { size: 15, fill: th.mute });
  c.text(32, 68, 'the busiest weekday lights up', { size: 12, fill: th.mute });
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], tot = Array(7).fill(0);
  data.days.forEach((d) => { tot[d.weekday] += d.count; });
  const max = Math.max(...tot, 1), top = tot.indexOf(max);
  names.forEach((nm, i) => {
    const y = 102 + i * 34, n = Math.round((tot[i] / max) * 16);
    c.text(32, y + 12, nm, { size: 13, fill: i === top ? th.accent : th.mute });
    for (let b = 0; b < n; b++) c.rect(80 + b * 20, y, 16, 16, { fill: i === top ? th.accent : th.ramp[2], rx: 4, cls: 'p', delay: 0.2 + i * 0.2 + b * 0.04 });
    c.text(HALF - 32, y + 12, fmt(tot[i]), { size: 13, anchor: 'end', cls: 'r', delay: 1 + i * 0.2 });
  });
  return c.sample(sample);
}

// ---------- 4. Stats towers ----------
export function stats(cfg, th, data, sample) {
  const c = new Card(HALF, 360, th, 'Activity: commits, pull requests, issues, stars, repositories');
  c.text(32, 46, '$ gh api activity', { size: 15, fill: th.mute });
  c.text(32, 68, 'commits: past year, rest: all time', { size: 12, fill: th.mute });
  const items = [['commits', data.commits], ['PRs', data.prs], ['issues', data.issues], ['stars', data.stars], ['repos', data.repos]];
  const maxB = 10, base = 306, step = 21, colW = (HALF - 64) / items.length;
  const top = Math.log10(Math.max(...items.map((i) => i[1]), 1) + 1);
  items.forEach(([label, v], k) => {
    const n = v > 0 ? Math.max(1, Math.round((Math.log10(v + 1) / top) * maxB)) : 0;
    const cx = 32 + colW * k + colW / 2;
    for (let b = 0; b < n; b++) {
      const fill = th.ramp[1 + Math.min(3, Math.floor((b / Math.max(n - 1, 1)) * 3.99))];
      c.rect(cx - 22, base - (b + 1) * step + 3, 44, 17, { fill, rx: 4, cls: 'd', delay: 0.2 + k * 0.25 + b * 0.07 });
    }
    c.text(cx, base - n * step - 8, fmt(v), { size: 17, weight: 700, anchor: 'middle', cls: 'r', delay: 0.8 + k * 0.25 + n * 0.07 });
    c.text(cx, base + 28, label, { size: 12, fill: th.mute, anchor: 'middle' });
  });
  return c.sample(sample);
}

// ---------- 5. Languages ----------
export function languages(cfg, th, data, sample) {
  const c = new Card(HALF, 360, th, 'Languages across public repositories, 100 squares');
  c.text(32, 46, '$ cloc --by-percent', { size: 15, fill: th.mute });
  c.text(32, 68, 'each square is 1% of public code', { size: 12, fill: th.mute });
  const entries = Object.entries(data.languages).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, e) => s + e[1], 0) || 1;
  const top = entries.slice(0, 5), restSize = entries.slice(5).reduce((s, e) => s + e[1], 0);
  const groups = [...top, ...(restSize ? [['Other', restSize]] : [])].map(([name, size]) => ({ name, size }));
  // largest-remainder allocation so squares sum to exactly 100
  groups.forEach((g) => { g.exact = (g.size / total) * 100; g.n = Math.floor(g.exact); });
  let left = 100 - groups.reduce((s, g) => s + g.n, 0);
  [...groups].sort((a, b) => (b.exact - b.n) - (a.exact - a.n)).forEach((g) => { if (left-- > 0) g.n++; });
  groups.forEach((g, i) => { g.fill = g.name === 'Other' ? th.rest : th.cat[i]; });
  const sq = groups.flatMap((g) => Array(g.n).fill(g.fill));
  sq.forEach((fill, i) => c.rect(32 + (i % 10) * 24, 96 + Math.floor(i / 10) * 24, 20, 20, { fill, rx: 4, cls: 'p', delay: 0.2 + i * 0.03 }));
  groups.forEach((g, i) => {
    const y = 124 + i * 34;
    c.rect(300, y - 11, 12, 12, { fill: g.fill, rx: 3, cls: 'r', delay: 0.5 + i * 0.2 });
    c.text(324, y, g.name, { size: 15, cls: 'r', delay: 0.5 + i * 0.2 });
    c.text(HALF - 32, y, `${g.n}%`, { size: 15, fill: th.mute, anchor: 'end', cls: 'r', delay: 0.5 + i * 0.2 });
  });
  return c.sample(sample);
}

// ---------- 6. Streak ----------
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayLabel = (iso) => `${MON[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}`;
export function streaks(days) {
  let best = { len: 0, end: -1 }, run = 0;
  days.forEach((d, i) => {
    run = d.count > 0 ? run + 1 : 0;
    if (run > best.len) best = { len: run, end: i };
  });
  let cur = 0, i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--; // today may not have a commit yet
  for (; i >= 0 && days[i].count > 0; i--) cur++;
  return { best, current: cur };
}
export function streak(cfg, th, data, sample) {
  const days = data.days, c = new Card(FULL, 320, th, 'Contribution calendar and streaks');
  c.text(40, 50, '$ git shortlog --since="1 year"', { size: 15, fill: th.mute });
  const [gx, gy, gp] = [40, 112, 15], max = Math.max(...days.map((d) => d.count), 1);
  const level = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  const first = days[0].weekday, col = (i) => Math.floor((i + first) / 7), row = (i) => (i + first) % 7;
  let lastMonth = -1;
  days.forEach((d, i) => {
    const m = +d.date.slice(5, 7);
    if (row(i) === 0 && m !== lastMonth) { lastMonth = m; if (col(i) < 51) c.text(gx + col(i) * gp, 98, MON[m - 1], { size: 11, fill: th.mute }); }
    c.rect(gx + col(i) * gp, gy + row(i) * gp, 12, 12, { fill: th.ramp[level(d.count)], rx: 3, cls: 'p', delay: col(i) * 0.03 });
  });
  const { best, current } = streaks(days);
  const start = best.end - best.len + 1, span = Math.min(3.2, best.len * 0.12);
  for (let k = 0; k < best.len; k++) {
    const i = start + k;
    c.rect(gx + col(i) * gp - 1, gy + row(i) * gp - 1, 14, 14, { fill: th.accent, rx: 4, cls: 'p', delay: 1.8 + (k / best.len) * span });
  }
  c.text(gx, 252, 'less', { size: 11, fill: th.mute });
  th.ramp.forEach((f, i) => c.rect(gx + 40 + i * 17, 243, 12, 12, { fill: f, rx: 3 }));
  c.text(gx + 40 + 5 * 17 + 6, 252, 'more', { size: 11, fill: th.mute });
  c.text(gx, 290, best.len ? 'highlighted: longest streak' : 'no streak yet', { size: 11, fill: th.accent });
  const px = 900, stat = (y, big, label, sub, d) => {
    c.text(px, y, big, { size: 40, weight: 700, cls: 'r', delay: d });
    c.text(px, y + 24, label, { size: 13, fill: th.mute, cls: 'r', delay: d });
    if (sub) c.text(px, y + 44, sub, { size: 12, fill: th.accent, cls: 'r', delay: d });
  };
  stat(112, fmt(data.total), 'contributions, past year', null, 0.4);
  stat(190, `${current} d`, 'current streak', null, 0.6);
  stat(268, `${best.len} d`, 'longest streak', best.len ? `${dayLabel(days[start].date)} - ${dayLabel(days[best.end].date)}` : null, 0.8);
  return c.sample(sample);
}

// ---------- 7. Projects ----------
export function projectsHeading(cfg, th) {
  const c = new Card(FULL, 110, th, 'Selected projects');
  c.text(40, 56, 'Selected work', { size: 28, weight: 700 });
  c.text(40, 86, 'six repositories. Each card links to the code.', { size: 14, fill: th.mute });
  return c;
}
export function project(cfg, th, p) {
  const c = new Card(HALF, 250, th, `${p.repo}: ${p.desc}`);
  c.text(32, 58, p.repo, { size: 22, weight: 700, cls: 'r', delay: 0.2 });
  wrap(p.desc, 15, HALF - 64).slice(0, 3).forEach((l, i) => c.text(32, 96 + i * 24, l, { size: 15, fill: th.mute, cls: 'r', delay: 0.4 + i * 0.1 }));
  c.rect(32, 172, 11, 11, { fill: th.cat[0], rx: 3, cls: 'p', delay: 0.8 });
  c.text(52, 182, p.lang, { size: 14, cls: 'r', delay: 0.8 });
  let x = 32;
  p.tags.forEach((t, i) => {
    const w = textW(t, 12) + 20;
    c.rect(x, 202, w, 26, { fill: th.tile, rx: 13, stroke: th.border, cls: 'p', delay: 1 + i * 0.12 });
    c.text(x + 10, 219, t, { size: 12, fill: th.accent, cls: 'r', delay: 1 + i * 0.12 });
    x += w + 8;
  });
  return c;
}

// ---------- 8. Links ----------
export function link(cfg, th, l) {
  const c = new Card(300, 92, th, `${l.label}: ${l.sub}`);
  const ix = 28, iy = 28, s = th.mute;
  if (icon(l.icon)) c.add(iconSvg(l.icon, ix, iy, 36, th.text));
  else if (l.icon === 'in') {
    c.rect(ix, iy, 36, 36, { fill: 'none', rx: 8, stroke: th.text });
    c.text(ix + 18, iy + 25, 'in', { size: 17, weight: 700, anchor: 'middle' });
  } else if (l.icon === 'mail') {
    c.add(`<g fill="none" stroke="${th.text}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="${ix}" y="${iy + 5}" width="36" height="26" rx="5"/><path d="M${ix + 2} ${iy + 9}l16 12 16-12"/></g>`);
  } else {
    c.add(`<g fill="none" stroke="${th.text}" stroke-width="2" stroke-linecap="round"><circle cx="${ix + 18}" cy="${iy + 18}" r="16"/><ellipse cx="${ix + 18}" cy="${iy + 18}" rx="7" ry="16"/><path d="M${ix + 2} ${iy + 18}h32"/></g>`);
  }
  c.text(84, 46, l.label, { size: 20, weight: 700 });
  c.text(84, 68, l.sub, { size: 12, fill: s });
  return c;
}

// ---------- 9. Footer ----------
export function footer(cfg, th) {
  const c = new Card(FULL, 150, th, 'git push origin main: Everything up-to-date');
  c.text(40, 54, '$ git push origin main', { size: 20, cls: 'r', delay: 0.2 });
  const n = 50;
  for (let i = 0; i < n; i++) c.rect(40 + i * 24, 76, 18, 18, { fill: th.ramp[1 + Math.min(3, Math.floor((i / n) * 4))], rx: 4, cls: 'p', delay: 0.8 + i * 0.05 });
  c.text(40, 130, 'Everything up-to-date', { size: 18, fill: th.accent, cls: 'r', delay: 3.6 });
  return c;
}

export { mix };
