// Draws every card (light + dark) into profile/cards/ and writes README.md.
// Usage: node profile/render.mjs [--preview <dir>]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { THEMES, rng } from './lib.mjs';
import * as K from './cards.mjs';

const here = (p) => new URL(p, import.meta.url);
const cfg = JSON.parse(readFileSync(here('./config.json'), 'utf8'));
const dataFile = here('./data/github.json');
const sample = !existsSync(dataFile);

function sampleData() {
  const r = rng(11), days = [];
  const start = new Date(Date.UTC(2025, 11, 28));
  for (let i = 0; i < 364; i++) {
    const d = new Date(start.getTime() + i * 864e5);
    days.push({ date: d.toISOString().slice(0, 10), count: r() < 0.35 ? 0 : Math.floor(r() ** 2 * 14), weekday: d.getUTCDay() });
  }
  return {
    commits: 420, prs: 36, issues: 12, stars: 3, repos: 24, total: days.reduce((s, d) => s + d.count, 0), days,
    languages: { Python: 52000, TypeScript: 31000, HTML: 9000, Go: 6000, TeX: 3000, Java: 2000 },
  };
}
const data = sample ? sampleData() : JSON.parse(readFileSync(dataFile, 'utf8'));

const builders = {
  header: (th) => K.header(cfg, th, sample),
  highlights: (th) => K.highlights(cfg, th),
  about: (th) => K.about(cfg, th),
  stack: (th) => K.stack(cfg, th),
  stats: (th) => K.stats(cfg, th, data, sample),
  languages: (th) => K.languages(cfg, th, data, sample),
  monthly: (th) => K.monthly(cfg, th, data, sample),
  weekdays: (th) => K.weekdays(cfg, th, data, sample),
  streak: (th) => K.streak(cfg, th, data, sample),
  'projects-heading': (th) => K.projectsHeading(cfg, th),
  ...Object.fromEntries(cfg.projects.map((p, i) => [`project-${i}`, (th) => K.project(cfg, th, p)])),
  ...Object.fromEntries(cfg.links.map((l, i) => [`link-${i}`, (th) => K.link(cfg, th, l)])),
  footer: (th) => K.footer(cfg, th),
};

mkdirSync(here('./cards/'), { recursive: true });
for (const [name, build] of Object.entries(builders)) {
  for (const t of ['dark', 'light']) {
    const svg = await build(THEMES[t], t).svg();
    writeFileSync(here(`./cards/${name}-${t}.svg`), svg);
  }
}

// ---------- README ----------
const ver = Date.now().toString(36); // new URL per render so GitHub's image cache refetches
const pic = (name, alt, width) => {
  const p = `profile/cards/${name}`;
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="${p}-dark.svg?v=${ver}"><source media="(prefers-color-scheme: light)" srcset="${p}-light.svg?v=${ver}"><img src="${p}-dark.svg?v=${ver}" alt="${alt.replace(/"/g, '&quot;')}" width="${width}"></picture>`;
};
const gh = `https://github.com/${cfg.username}`;
const md = [
  `<div align="center">`, '',
  pic('header', `${cfg.name}: ${cfg.role} ${cfg.location}`, '100%'), '',
  pic('about', 'About me as a git log, newest commit first', '100%'), '',
  pic('highlights', 'Highlights: ' + cfg.highlights.map((h) => h.join(' ')).join('; '), '100%'), '',
  pic('stack', `Tech stack: ${cfg.stack.map((s) => s[0]).join(', ')}`, '100%'), '',
  pic('stats', 'Activity towers: commits, pull requests, issues, stars, repositories', '49%') + ' ' +
    pic('languages', 'Language mix across public repositories', '49%'), '',
  pic('monthly', 'Contributions per month over the past year', '49%') + ' ' +
    pic('weekdays', 'Contributions by weekday over the past year', '49%'), '',
  pic('streak', 'Contribution calendar for the past year with the longest streak highlighted', '100%'), '',
  pic('projects-heading', 'Selected work', '100%'), '',
  ...[0, 2, 4].map((i) => cfg.projects.slice(i, i + 2).map((p, j) =>
    `<a href="${gh}/${p.repo}">${pic(`project-${i + j}`, `${p.repo}: ${p.desc}`, '49%')}</a>`).join(' ') + '\n'),
  cfg.links.map((l, i) => `<a href="${l.url}">${pic(`link-${i}`, `${l.label}: ${l.sub}`, '23%')}</a>`).join(' '), '',
  pic('footer', 'git push origin main. Everything up-to-date.', '100%'), '',
  `</div>`, '',
].join('\n');
writeFileSync(here('../README.md'), md);

// ---------- optional preview page ----------
const pv = process.argv.indexOf('--preview');
if (pv > 0) {
  const dir = process.argv[pv + 1];
  mkdirSync(dir, { recursive: true });
  const body = (t) => md.replace(/<picture>.*?<\/picture>/g, (m) => m.replace(/<picture>.*?(<img src=")[^"]*(" alt="[^"]*" width="[^"]*">)<\/picture>/, (_, a, b) => {
    const name = /srcset="profile\/cards\/([^"?]*)-dark\.svg/.exec(m)[1];
    return `${a}/profile/cards/${name}-${t}.svg${b}`;
  })).replace(/<div align="center">|<\/div>/g, '');
  const col = (t, bg, fg) => `<section style="background:${bg};color:${fg};padding:24px"><h2 style="font:600 14px system-ui;margin:0 0 12px">${t} mode, 830px README width</h2><div style="width:830px;margin:auto;text-align:center">${body(t)}</div></section>`;
  writeFileSync(`${dir}/preview.html`, `<!doctype html><meta charset="utf-8"><title>Profile preview</title><body style="margin:0">${col('dark', '#0d1117', '#e6edf3')}${col('light', '#ffffff', '#1f2328')}`);
  console.log(`Preview page written: ${dir}/preview.html (serve with /profile -> repo/profile)`);
}
console.log(`Rendered ${Object.keys(builders).length * 2} cards${sample ? ' (sample data)' : ''}.`);
