import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';
import * as simpleIcons from 'simple-icons';

const require = createRequire(import.meta.url);
const fontFile = (w) => readFileSync(require.resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff`));

// Light mode: white cards with corporate-blue details.
const WHITE = {
  bg: '#FFFFFF', border: '#DDE6F0', text: '#0B2545', mute: '#5B6F86', accent: '#0A5DAA', tile: '#F4F8FC',
  ramp: ['#E8F0F9', '#C5DBF0', '#85B3DD', '#3D84C6', '#0A5DAA'],
  cat: ['#0A5DAA', '#2FA3DC', '#8FA3B8', '#0B2545', '#B5D3EE'], rest: '#DCE5EE',
};
// Dark mode: card background equals GitHub's dark page (#0D1117) so cards blend in; blue and white details.
const NIGHT = {
  bg: '#0D1117', border: '#1F2B3D', text: '#E6EDF3', mute: '#8294AB', accent: '#4DA3F0', tile: '#111925',
  ramp: ['#161E2B', '#1E3A5C', '#2B6CB0', '#4DA3F0', '#BFE0FF'],
  cat: ['#4DA3F0', '#8CC6F7', '#8294AB', '#E6EDF3', '#2B6CB0'], rest: '#1B2535',
};
export const THEMES = { dark: NIGHT, light: WHITE };

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const [x, y] = [hex(a), hex(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
/** 7 shades interpolated from the 5-stop ramp (index 0 = empty). */
export const ramp7 = (th) => Array.from({ length: 7 }, (_, i) => {
  const p = (i / 6) * 4, lo = Math.floor(p);
  return lo >= 4 ? th.ramp[4] : mix(th.ramp[lo], th.ramp[lo + 1], p - lo);
});

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const shortHash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h.toString(16).padStart(8, '0').slice(0, 7);
};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fmt = (n) => Number(n).toLocaleString('en-US');
export const num = (n) => Math.round(n * 100) / 100;

const CHAR_W = 0.6; // JetBrains Mono advance width / em
export const textW = (s, size) => [...s].length * size * CHAR_W;
export function wrap(s, size, maxW) {
  const per = Math.floor(maxW / (size * CHAR_W)), lines = [];
  let cur = '';
  for (const w of s.split(' ')) {
    if ((cur ? cur + ' ' + w : w).length > per && cur) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

// 5x7 pixel font, A-Z. Rows are 5-char strings.
const G = (s) => s.split(',');
export const PIXEL = {
  A: G('01110,10001,10001,11111,10001,10001,10001'), B: G('11110,10001,10001,11110,10001,10001,11110'),
  C: G('01110,10001,10000,10000,10000,10001,01110'), D: G('11110,10001,10001,10001,10001,10001,11110'),
  E: G('11111,10000,10000,11110,10000,10000,11111'), F: G('11111,10000,10000,11110,10000,10000,10000'),
  G: G('01110,10001,10000,10111,10001,10001,01111'), H: G('10001,10001,10001,11111,10001,10001,10001'),
  I: G('01110,00100,00100,00100,00100,00100,01110'), J: G('00111,00010,00010,00010,00010,10010,01100'),
  K: G('10001,10010,10100,11000,10100,10010,10001'), L: G('10000,10000,10000,10000,10000,10000,11111'),
  M: G('10001,11011,10101,10101,10001,10001,10001'), N: G('10001,11001,10101,10011,10001,10001,10001'),
  O: G('01110,10001,10001,10001,10001,10001,01110'), P: G('11110,10001,10001,11110,10000,10000,10000'),
  Q: G('01110,10001,10001,10001,10101,10010,01101'), R: G('11110,10001,10001,11110,10100,10010,10001'),
  S: G('01111,10000,10000,01110,00001,00001,11110'), T: G('11111,00100,00100,00100,00100,00100,00100'),
  U: G('10001,10001,10001,10001,10001,10001,01110'), V: G('10001,10001,10001,10001,10001,01010,00100'),
  W: G('10001,10001,10001,10101,10101,11011,10001'), X: G('10001,10001,01010,00100,01010,10001,10001'),
  Y: G('10001,10001,01010,00100,00100,00100,00100'), Z: G('11111,00001,00010,00100,01000,10000,11111'),
};
/** Returns set of "col,row" cells lit for a name, plus its width in columns. */
export function pixelName(name) {
  const cells = new Set();
  let col = 0;
  for (const ch of name.toUpperCase()) {
    const g = PIXEL[ch];
    if (!g) throw new Error(`No pixel glyph for "${ch}" (name must be A-Z)`);
    g.forEach((row, r) => [...row].forEach((v, c) => v === '1' && cells.add(`${col + c},${r}`)));
    col += 6;
  }
  return { cells, cols: col - 1 };
}

/** simple-icons glyph (24x24 viewBox path) or null. */
export const icon = (key) => simpleIcons[key] ?? null;
const FALLBACK_ICON = 'M8 7l-5 5 5 5M16 7l5 5-5 5'; // line "</>"
export function iconSvg(key, x, y, size, color) {
  const i = icon(key), s = size / 24;
  const body = i
    ? `<path d="${i.path}" fill="${color}"/>`
    : `<path d="${FALLBACK_ICON}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<g transform="translate(${num(x)} ${num(y)}) scale(${num(s)})">${body}</g>`;
}

const CSS = `
text{font-family:'JBM',ui-monospace,SFMono-Regular,Menlo,monospace}
.p,.f,.d,.r,.g,.lit{animation-duration:12s;animation-iteration-count:infinite;animation-fill-mode:backwards;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
.p,.f,.d,.g{transform-box:fill-box;transform-origin:center}
.p{animation-name:pop}.f{animation-name:flip}.d{animation-name:drop}.r{animation-name:rise}.g{animation-name:grow;transform-origin:top}.lit{animation-name:lit}
.sw{animation:sweep 12s infinite linear}
@keyframes pop{0%{opacity:0;transform:scale(.3)}5%{opacity:1;transform:scale(1)}86%{opacity:1;transform:scale(1)}93%,100%{opacity:0;transform:scale(.3)}}
@keyframes flip{0%{opacity:0;transform:scaleX(0)}6%{opacity:1;transform:scaleX(1)}86%{opacity:1;transform:scaleX(1)}93%,100%{opacity:0;transform:scaleX(0)}}
@keyframes drop{0%{opacity:0;transform:translateY(-60px)}6%{opacity:1;transform:translateY(0)}86%{opacity:1;transform:translateY(0)}93%,100%{opacity:0;transform:translateY(-60px)}}
@keyframes rise{0%{opacity:0;transform:translateX(-10px)}5%{opacity:1;transform:translateX(0)}86%{opacity:1;transform:translateX(0)}93%,100%{opacity:0;transform:translateX(-10px)}}
@keyframes grow{0%{transform:scaleY(0)}30%{transform:scaleY(1)}88%{transform:scaleY(1)}95%,100%{transform:scaleY(0)}}
@keyframes lit{0%,8%{fill:var(--b)}20%,86%{fill:var(--a)}94%,100%{fill:var(--b)}}
@keyframes sweep{0%,26%{transform:translateX(-160px);opacity:0}30%{opacity:1}52%{opacity:1}56%,100%{transform:translateX(860px);opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.sw{display:none}}
`;

const fontCache = new Map();
async function fontCss(chars) {
  const text = [...chars].sort().join('');
  if (!fontCache.has(text)) {
    const faces = [];
    for (const w of [400, 700]) {
      const buf = await subsetFont(fontFile(w), text, { targetFormat: 'woff2' });
      faces.push(`@font-face{font-family:'JBM';font-weight:${w};src:url(data:font/woff2;base64,${Buffer.from(buf).toString('base64')}) format('woff2')}`);
    }
    fontCache.set(text, faces.join(''));
  }
  return fontCache.get(text);
}

/** Collects SVG parts and the characters used, so the font can be cut to fit. */
export class Card {
  constructor(w, h, th, title) {
    Object.assign(this, { w, h, th, title, parts: [], chars: new Set(' ') });
  }
  add(s) { this.parts.push(s); return this; }
  rect(x, y, w, h, { fill, rx = 2, cls, delay, extra = '', stroke } = {}) {
    const d = delay != null ? `animation-delay:${num(delay)}s;` : '';
    return this.add(`<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" rx="${rx}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}${cls ? ` class="${cls}"` : ''}${d ? ` style="${d}"` : ''}${extra}/>`);
  }
  text(x, y, s, { size = 16, fill = this.th.text, weight = 400, anchor = 'start', cls, delay } = {}) {
    const wpx = textW(s, size);
    const [lo, hi] = anchor === 'end' ? [x - wpx, x] : anchor === 'middle' ? [x - wpx / 2, x + wpx / 2] : [x, x + wpx];
    if (lo < 12 || hi > this.w - 12) throw new Error(`Text overflows card "${this.title}": "${s}" (${num(lo)}..${num(hi)} of ${this.w})`);
    for (const c of s) this.chars.add(c);
    const d = delay != null ? ` style="animation-delay:${num(delay)}s"` : '';
    return this.add(`<text x="${num(x)}" y="${num(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ''}${d}>${esc(s)}</text>`);
  }
  sample(isSample) {
    if (isSample) this.text(this.w - 20, 28, 'Sample data', { size: 11, fill: this.th.mute, anchor: 'end' });
    return this;
  }
  async svg() {
    const { w, h, th } = this;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(this.title)}"><title>${esc(this.title)}</title><style>${await fontCss(this.chars)}${CSS}</style><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="${th.bg}" stroke="${th.border}"/>${this.parts.join('')}</svg>\n`;
  }
}
