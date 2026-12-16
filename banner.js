// Draws the Test Plan banner as SVG. Used by the Worker (index.js) and by the local preview script.
// Geometry follows the sheet's column widths (cw) so the picture lines up with the table under it.

const THEMES = {
  navy: {
    bg: ['#08122B', '#0F2150', '#1A2F6B'], swoosh: ['#22D3EE', '#3B82F6'], accent: '#22D3EE', accent2: '#3B82F6',
    title: '#FFFFFF', sub: '#9FB3D1', divider: 'rgba(255,255,255,0.35)',
    tile: 'solid', tiles: { pass: ['#2BD96B', '#139A47'], fail: ['#FF4D5E', '#C81E33'], na: ['#FFCB2E', '#E3A000'], blocked: ['#FF8A3D', '#E0531A'] },
    tileText: '#FFFFFF', panel: 'rgba(10,24,60,0.75)', panelEdge: '#22D3EE', track: 'rgba(255,255,255,0.15)',
  },
  purple: {
    bg: ['#22093F', '#3D1373', '#6A24B8'], swoosh: ['#FF9A1F', '#FFD23F'], accent: '#F6B73C', accent2: '#FF8A1F',
    title: '#FFFFFF', sub: '#E3D2FA', divider: 'rgba(255,255,255,0.4)',
    tile: 'cream', tiles: { pass: ['#2BD96B', '#139A47'], fail: ['#FF4D5E', '#C81E33'], na: ['#FFC21A', '#E3A000'], blocked: ['#FF5A4D', '#D42A1E'] },
    tileText: '#2A0E4D', panel: 'rgba(40,8,80,0.55)', panelEdge: 'rgba(255,255,255,0.35)', track: 'rgba(255,255,255,0.18)',
  },
};

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clampText = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
const num = (v, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d; };

// White glyph for each tile, centred at 0,0 inside a circle of radius r.
function icon(kind, r) {
  const k = r * 0.5;
  if (kind === 'pass') return `<path d="M${-k} 0 L${-k * 0.25} ${k * 0.75} L${k} ${-k * 0.65}" fill="none" stroke="#fff" stroke-width="${r * 0.32}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (kind === 'fail') return `<path d="M${-k * 0.7} ${-k * 0.7} L${k * 0.7} ${k * 0.7} M${k * 0.7} ${-k * 0.7} L${-k * 0.7} ${k * 0.7}" stroke="#fff" stroke-width="${r * 0.3}" stroke-linecap="round"/>`;
  if (kind === 'na') return `<path d="M${-k * 0.8} 0 L${k * 0.8} 0" stroke="#fff" stroke-width="${r * 0.32}" stroke-linecap="round"/>`;
  return `<circle r="${k * 0.85}" fill="none" stroke="#fff" stroke-width="${r * 0.22}"/><path d="M${-k * 0.6} ${-k * 0.6} L${k * 0.6} ${k * 0.6}" stroke="#fff" stroke-width="${r * 0.22}" stroke-linecap="round"/>`;
}

/**
 * q: { t, s, p, f, n, b, c (0–100), r, theme, cw: [widths of columns A..J], h, logo (data URI or '') }
 * returns { svg, width, height, split } in pixels — split = where the frozen columns end (A:C); the picture is cut there
 * (part=left / right) because one merged cell can't cross the frozen line in Sheets.
 */
export function bannerSvg(q) {
  const T = THEMES[q.theme] || THEMES.navy;
  const cw = (q.cw && q.cw.length >= 10 ? q.cw : [14, 160, 260, 500, 125, 125, 150, 125, 135, 110]).map(x => num(x, 100));
  const H = Math.max(110, Math.min(260, num(q.h, 146)));
  const x0 = []; cw.reduce((a, w, i) => { x0[i] = a; return a + w; }, 0);
  const W = x0[9] + cw[9], split = x0[3];
  const pct = Math.max(0, Math.min(100, Math.round(num(q.c)))), runs = Math.max(0, Math.round(num(q.r)));
  const title = clampText(String(q.t || 'Test Plan'), 40), sub = clampText(String(q.s || '').replace(/\s{2,}/g, '  ·  '), 70);
  const tileY = 12, tileH = H - 24, rr = 14;

  const defs = [`
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.bg[0]}"/><stop offset="0.55" stop-color="${T.bg[1]}"/><stop offset="1" stop-color="${T.bg[2]}"/></linearGradient>
    <linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.swoosh[0]}" stop-opacity="0.95"/><stop offset="1" stop-color="${T.swoosh[1]}" stop-opacity="0"/></linearGradient>
    <linearGradient id="ul" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.accent}"/><stop offset="1" stop-color="${T.accent2}" stop-opacity="0"/></linearGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.accent}"/><stop offset="1" stop-color="${T.accent2}"/></linearGradient>
    <linearGradient id="cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6DC"/><stop offset="1" stop-color="#F6D98F"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${T.accent}" stop-opacity="0.35"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></radialGradient>
`];
  const out = [];

  // Background, swooshes, soft glow
  out.push(`<rect width="${W}" height="${H}" fill="url(#bg)"/>`);
  out.push(`<path d="M-20 ${H * 0.55} L${W * 0.07} -10 L${W * 0.12} -10 L-20 ${H * 0.95} Z" fill="url(#sw)" opacity="0.9"/>`);
  out.push(`<path d="M-20 ${H * 1.05} L${W * 0.13} -10 L${W * 0.15} -10 L0 ${H * 1.1} Z" fill="url(#sw)" opacity="0.45"/>`);
  out.push(`<path d="M${W * 0.2} ${H} L${W * 0.36} 0 L${W * 0.37} 0 L${W * 0.215} ${H} Z" fill="#FFFFFF" opacity="0.04"/>`);
  out.push(`<circle cx="${x0[3] + cw[3] * 0.35}" cy="${H * 0.5}" r="${H * 1.2}" fill="url(#glow)" opacity="0.5"/>`);

  // Logo (columns B:C)
  const lx = x0[1] + 10, lw = x0[3] - lx - 20, lh = H - 30;
  if (q.logo) out.push(`<image href="${q.logo}" x="${lx}" y="15" width="${lw}" height="${lh}" preserveAspectRatio="xMidYMid meet"/>`);
  else out.push(`<text x="${lx + lw / 2}" y="${H / 2 + 14}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-style="italic" font-size="38" fill="#FFFFFF" stroke="#2A63D6" stroke-width="2" paint-order="stroke">HITWICKET</text>`);

  // Divider + title + underline + build line (column D)
  const tx = x0[3] + 28;
  out.push(`<rect x="${x0[3] + 6}" y="22" width="2" height="${H - 44}" fill="${T.divider}"/>`);
  out.push(`<text x="${tx}" y="${H * 0.5}" font-family="Montserrat" font-weight="700" font-size="28" fill="${T.title}">${esc(title)}</text>`);
  const ulw = Math.min(cw[3] - 50, Math.max(160, title.length * 16.5));
  out.push(`<rect x="${tx}" y="${H * 0.5 + 14}" width="${ulw}" height="4" rx="2" fill="url(#ul)"/>`);
  if (sub) out.push(`<text x="${tx}" y="${H * 0.5 + 40}" font-family="Montserrat" font-weight="500" font-size="14" fill="${T.sub}">${esc(sub)}</text>`);

  // Tiles over Result / Tester / Bug Number / Comments
  [['pass', 'Pass', q.p], ['fail', 'Fail', q.f], ['na', 'NA', q.n], ['blocked', 'Blocked', q.b]].forEach(([k, label, v], i) => {
    const col = 4 + i, x = x0[col] + 5, w = cw[col] - 10, cx = x + w / 2, [c1, c2] = T.tiles[k];
    defs.push(`<linearGradient id="t${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`);
    const fill = T.tile === 'cream' ? 'url(#cream)' : `url(#t${k})`;
    // soft shadow without a blur filter (blur costs ~4x the render time)
    out.push(`<rect x="${x + 1}" y="${tileY + 5}" width="${w}" height="${tileH}" rx="${rr}" fill="#000" opacity="0.22"/>`);
    out.push(`<rect x="${x}" y="${tileY + 2.5}" width="${w}" height="${tileH}" rx="${rr}" fill="#000" opacity="0.18"/>`);
    out.push(`<rect x="${x}" y="${tileY}" width="${w}" height="${tileH}" rx="${rr}" fill="${fill}"/>`);
    out.push(`<rect x="${x + 1}" y="${tileY + 1}" width="${w - 2}" height="${tileH * 0.45}" rx="${rr - 1}" fill="#FFFFFF" opacity="${T.tile === 'cream' ? 0.25 : 0.12}"/>`);
    const ir = 13, iy = tileY + 24;
    if (T.tile === 'cream') {
      out.push(`<g transform="translate(${cx} ${iy})"><circle r="${ir}" fill="url(#t${k})"/>${icon(k, ir)}</g>`);
    } else {
      out.push(`<g transform="translate(${cx} ${iy})"><circle r="${ir}" fill="#FFFFFF" opacity="0.28"/>${icon(k, ir)}</g>`);
    }
    out.push(`<text x="${cx}" y="${tileY + 62}" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="16" fill="${T.tileText}">${label}</text>`);
    out.push(`<text x="${cx}" y="${tileY + tileH - 12}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="36" fill="${T.tileText}">${Math.max(0, Math.round(num(v)))}</text>`);
  });

  // Coverage ring (column I) + Total Runs (column J) in one glass panel
  const px = x0[8] + 6, pw = cw[8] + cw[9] - 12;
  out.push(`<rect x="${px}" y="${tileY}" width="${pw}" height="${tileH}" rx="${rr}" fill="${T.panel}" stroke="${T.panelEdge}" stroke-width="1.5"/>`);
  const ccx = x0[8] + cw[8] / 2 + 2, ccy = tileY + 30 + (tileH - 30) / 2, R = Math.min(32, (tileH - 40) / 2), sw = 9;
  out.push(`<text x="${ccx}" y="${tileY + 24}" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="13" fill="#FFFFFF">Total % Covered</text>`);
  out.push(`<circle cx="${ccx}" cy="${ccy}" r="${R}" fill="none" stroke="${T.track}" stroke-width="${sw}"/>`);
  if (pct > 0) {
    const a = Math.min(pct, 99.99) / 100 * Math.PI * 2, ex = ccx + R * Math.sin(a), ey = ccy - R * Math.cos(a);
    out.push(`<path d="M${ccx} ${ccy - R} A${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}" fill="none" stroke="url(#ring)" stroke-width="${sw}" stroke-linecap="round"/>`);
  }
  out.push(`<text x="${ccx}" y="${ccy + 7}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="19" fill="#FFFFFF">${pct}%</text>`);
  out.push(`<rect x="${x0[9]}" y="${tileY + 16}" width="1.5" height="${tileH - 32}" fill="${T.divider}"/>`);
  const rcx = x0[9] + cw[9] / 2 - 3;
  out.push(`<text x="${rcx}" y="${tileY + 24}" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="13" fill="#FFFFFF">Total Runs</text>`);
  out.push(`<text x="${rcx}" y="${ccy + 16}" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="46" fill="#FFFFFF">${runs}</text>`);

  const body = `<defs>${defs.join('')}</defs>${out.join('')}`;
  const scale = 2;                                   // drawn at 2x so it stays sharp when Sheets scales it
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  return { svg, width: W * scale, height: H * scale, split: split * scale };
}

export function parseQuery(sp) {
  return {
    t: sp.get('t') || '', s: sp.get('s') || '', p: sp.get('p'), f: sp.get('f'), n: sp.get('n'), b: sp.get('b'),
    c: sp.get('c'), r: sp.get('r'), theme: sp.get('theme') || 'navy', part: sp.get('part') || 'full',
    cw: (sp.get('cw') || '').split(',').filter(Boolean).map(Number), h: sp.get('h'),
  };
}
