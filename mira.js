/* Mira Furniture — shared script: data, 3D furniture, page chrome, animations */
(function () {
'use strict';
const T = window.THREE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgba = (h, a) => { const [r, g, b] = hexRGB(h); return `rgba(${r},${g},${b},${a})`; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

/* =====================================================================
   DATA
   ===================================================================== */
const WOODS = {
  oak:    { name: 'European oak',    hex: '#B58B52', dark: '#7A5530', add: 0,    note: 'Straight-grained and pale, deepening to honey over the years.' },
  walnut: { name: 'American walnut', hex: '#5B3C28', dark: '#2A190F', add: 0.12, note: 'Chocolate brown with a calm, even figure.' },
  ash:    { name: 'White ash',       hex: '#D6C3A0', dark: '#A38B63', add: -0.04, note: 'Near white with a bold, open grain.' },
  teak:   { name: 'Burmese teak',    hex: '#9A6434', dark: '#5A3416', add: 0.08, note: 'Naturally oily and weatherproof. Made for open air.' }
};
const FAB = { moss: '#5E6B4A', rust: '#9C4A2F', linen: '#CFC6B2', indigo: '#2E3E66', none: '#CFC6B2' };
const FABN = { moss: 'Moss wool', rust: 'Rust bouclé', linen: 'Natural linen', indigo: 'Indigo cotton' };
const ACC = { moss: '#C2A869', rust: '#E1D3B8', linen: '#3E4B3F', indigo: '#B79A62', none: '#7C6A4D' };
const ROOMS = {
  living:    { name: 'Living',    blurb: 'Sofas, lounge chairs and low tables for the room everyone ends up in.', wall: '#2F3D35', hero: 'tova-sofa' },
  bedroom:   { name: 'Bedroom',   blurb: 'Beds, nightstands and wardrobes built quiet, with drawers that glide on waxed wood.', wall: '#5A5146', hero: 'nidra-bed' },
  dining:    { name: 'Dining',    blurb: 'Long tables, chairs and benches sized for the whole family on a Sunday.', wall: '#4A2D2B', hero: 'sangat-table' },
  workspace: { name: 'Workspace', blurb: 'Desks, bookcases and stools for reading, writing and making.', wall: '#252E3C', hero: 'draft-desk' },
  outdoor:   { name: 'Outdoor',   blurb: 'Teak pieces for verandas, balconies and courtyards. Built for monsoon.', wall: '#CBBDA0', hero: 'veranda-lounger' },
  storage:   { name: 'Storage',   blurb: 'Chests, sideboards and almirahs with hand-cut dovetails throughout.', wall: '#33373A', hero: 'chest-of-days' }
};
const MAKERS = {
  rhea:   { name: 'Rhea Kulkarni', ini: 'R', role: 'Frames & upholstery', yrs: 14, bio: 'Builds every sofa and armchair frame, then upholsters it herself in wool, linen or cotton duck. Tests each seat for a full week in the showroom before it ships.', tools: 'Spokeshave · webbing stretcher · 1952 Singer' },
  imran:  { name: 'Imran Sheikh',  ini: 'I', role: 'Casework & joinery', yrs: 21, bio: 'The workshop\'s longest-serving maker. Cuts the dovetails on every drawer and wardrobe by hand, about forty a week.', tools: 'Japanese dozuki saw · marking gauge · bench chisels' },
  tenzin: { name: 'Tenzin Dolma',  ini: 'T', role: 'Finishing', yrs: 9, bio: 'Mixes the oil and wax finishes in small batches and hand-rubs every surface in five coats. Signs the underside of each piece she finishes.', tools: 'Card scraper · cotton pads · her own oil blend' },
  arjun:  { name: 'Arjun Pillai',  ini: 'A', role: 'Tables & outdoor teak', yrs: 12, bio: 'Grew up building boats in Kerala and makes outdoor pieces the same way, with drainage gaps and joints that ride out a monsoon.', tools: 'Drawknife · steam box · moisture meter' }
};
const P_ = (id, name, room, type, wood, fab, price, dims, weeks, maker, desc, joint) => ({ id, name, room, type, wood, fab, price, dims, weeks, maker, desc, joint });
const PRODUCTS = [
  P_('tova-sofa', 'Tova Sofa', 'living', 'sofa', 'oak', 'moss', 148000, [2140, 920, 780], 8, 'rhea', 'A deep three-seater on a frame you could stand on. Feather-wrapped cushions and removable wool covers, finished on oak feet.', 'Mortise and tenon frame, hand-tied springs'),
  P_('kesh-chair', 'Kesh Lounge Chair', 'living', 'armchair', 'walnut', 'rust', 62500, [780, 820, 760], 7, 'rhea', 'Low, wide and generous. A reading chair with a walnut base and bouclé upholstery that gets better with sitting.', 'Bridle-jointed frame'),
  P_('pali-table', 'Pali Coffee Table', 'living', 'coffee', 'ash', 'none', 38000, [1200, 600, 380], 5, 'arjun', 'A long low table with a slatted shelf below for books and whatever else the room collects.', 'Through-wedged tenons'),
  P_('orbit-side', 'Orbit Side Table', 'living', 'side', 'teak', 'none', 14500, [450, 450, 520], 4, 'arjun', 'A turned pedestal under a round top. Small enough to move with one hand, solid enough to hold a lamp.', 'Turned pedestal, concealed cleat'),
  P_('nidra-bed', 'Nidra Bed', 'bedroom', 'bed', 'walnut', 'linen', 124000, [1650, 2150, 1050], 9, 'imran', 'A queen bed with a tall slatted headboard. The frame comes apart for moving without losing any strength.', 'Bed bolts into cut mortises'),
  P_('hush-night', 'Hush Nightstand', 'bedroom', 'night', 'oak', 'none', 19800, [480, 400, 560], 5, 'imran', 'Two drawers on waxed wooden runners. They close in near silence, with no hardware involved.', 'Hand-cut dovetail drawers'),
  P_('almira-wardrobe', 'Almira Wardrobe', 'bedroom', 'wardrobe', 'ash', 'none', 136000, [1200, 600, 2000], 10, 'imran', 'A tall two-door almirah with a hanging rail, three shelves and a cedar-lined drawer at the foot.', 'Frame and panel doors'),
  P_('ledger-dresser', 'Ledger Dresser', 'bedroom', 'dresser', 'oak', 'none', 78000, [1400, 500, 820], 8, 'imran', 'Six drawers, graduated so the deepest sits at the bottom where the heaviest things go.', 'Dovetails, dust panels between drawers'),
  P_('sangat-table', 'Sangat Dining Table', 'dining', 'dining', 'teak', 'none', 96000, [2000, 950, 750], 8, 'arjun', 'Seats eight without anyone sharing a leg. The top is four boards matched from a single log.', 'Trestle with cross-halved stretcher'),
  P_('pith-chair', 'Pith Dining Chair', 'dining', 'chair', 'oak', 'linen', 16400, [460, 520, 800], 5, 'rhea', 'Light enough to lift with two fingers, strong enough to lean back on. A linen back pad softens the line.', 'Mortise and tenon throughout'),
  P_('long-bench', 'Long Bench', 'dining', 'bench', 'walnut', 'none', 34000, [1800, 380, 450], 5, 'arjun', 'A splayed-leg bench for the wall side of the table. Equally at home at the foot of a bed.', 'Wedged through-tenons'),
  P_('thali-sideboard', 'Thali Sideboard', 'dining', 'sideboard', 'walnut', 'none', 88000, [1800, 450, 780], 9, 'imran', 'Three bays: two with shelves for plates, one with dividers for trays and thalis.', 'Frame and panel, dovetailed carcass'),
  P_('draft-desk', 'Draft Desk', 'workspace', 'desk', 'ash', 'none', 54000, [1400, 700, 740], 6, 'imran', 'A writing desk with one wide drawer and a cable slot cut into the back edge, in solid wood.', 'Mortise and tenon apron'),
  P_('spine-bookcase', 'Spine Bookcase', 'workspace', 'shelf', 'oak', 'indigo', 46500, [900, 340, 1900], 6, 'imran', 'Five shelves, each rated for 40 kg. The back is solid tongue-and-groove boards, not board stock.', 'Housed shelves, tongue and groove back'),
  P_('perch-stool', 'Perch Stool', 'workspace', 'stool', 'walnut', 'none', 11200, [380, 380, 650], 3, 'arjun', 'A counter-height stool with a footring worn into shape by test sitters.', 'Round tenons, wedged'),
  P_('margin-chair', 'Margin Desk Chair', 'workspace', 'chair', 'teak', 'indigo', 18900, [460, 520, 820], 5, 'rhea', 'Our dining chair with a taller back and an indigo cotton pad for long hours of writing.', 'Mortise and tenon throughout'),
  P_('veranda-lounger', 'Veranda Lounger', 'outdoor', 'lounger', 'teak', 'rust', 72000, [1950, 700, 850], 8, 'arjun', 'A reclining lounger with quick-dry cushions and a back that settles at the angle for an afternoon nap.', 'Drained mortises, teak pegs'),
  P_('monsoon-bench', 'Monsoon Bench', 'outdoor', 'bench', 'teak', 'none', 36000, [1500, 420, 450], 5, 'arjun', 'A slight crown on the seat sends rain straight off. Left unfinished, it silvers within a year.', 'Wedged through-tenons'),
  P_('courtyard-table', 'Courtyard Table', 'outdoor', 'dining', 'teak', 'none', 68000, [1600, 900, 740], 7, 'arjun', 'A six-seater for outdoor meals. Gaps between the top boards let water drain.', 'Trestle with cross-halving'),
  P_('jharokha-stool', 'Jharokha Stool', 'outdoor', 'stool', 'teak', 'none', 9800, [380, 380, 450], 3, 'arjun', 'A low stool for balconies and plant corners. Stack two and you have a side table.', 'Round tenons, wedged'),
  P_('chest-of-days', 'Chest of Days', 'storage', 'dresser', 'oak', 'none', 64000, [1200, 480, 820], 7, 'imran', 'A six-drawer chest. Each drawer front is cut in sequence from one board so the grain runs across the whole face.', 'Hand-cut dovetails'),
  P_('loft-shelf', 'Loft Shelf', 'storage', 'shelf', 'walnut', 'rust', 42000, [900, 340, 1900], 6, 'imran', 'Our bookcase in walnut, for people who prefer their shelves to look as good as what is on them.', 'Housed shelves'),
  P_('trunk-cabinet', 'Trunk Cabinet', 'storage', 'sideboard', 'ash', 'none', 58000, [1500, 450, 780], 7, 'imran', 'A pale ash cabinet for hallways and living rooms. Slatted doors keep the contents aired.', 'Frame and slatted panels'),
  P_('hall-almira', 'Hall Almira', 'storage', 'wardrobe', 'walnut', 'none', 128000, [1000, 550, 1900], 10, 'imran', 'A narrower almirah for halls and studies, with adjustable shelves inside.', 'Frame and panel doors')
];
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const priceFor = (p, wood) => Math.round((p.price * (1 + WOODS[wood].add - WOODS[p.wood].add)) / 100) * 100;

/* =====================================================================
   TEXTURES (procedural)
   ===================================================================== */
const texCache = {};
function canvasTex(key, make, opt = {}) {
  if (texCache[key]) return texCache[key];
  const t = new T.CanvasTexture(make());
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  if (!opt.linear) t.encoding = T.sRGBEncoding;
  if (opt.repeat) t.repeat.set(opt.repeat[0], opt.repeat[1]);
  if (opt.rot) { t.center.set(.5, .5); t.rotation = opt.rot; }
  return (texCache[key] = t);
}
function woodCanvas(hex, dark, seed) {
  const S = 512, c = cv(S, S), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = hex; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 16; i++) { // tonal bands
    const y = r() * S, h = 24 + r() * 80, gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, rgba(dark, .1 + r() * .16)); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, y, S, h);
    g.fillRect(0, y - S, S, h); g.fillRect(0, y + S, S, h);
  }
  for (let i = 0; i < 520; i++) { // grain lines
    const y0 = r() * S, amp = 1 + r() * 5, k = 1 + Math.floor(r() * 5), f = k * 2 * Math.PI / S, ph = r() * 6.28;
    g.strokeStyle = r() > .45 ? rgba(dark, .05 + r() * .16) : 'rgba(255,255,255,' + (.03 + r() * .06) + ')';
    g.lineWidth = .4 + r() * 1.5;
    for (const dy of [-S, 0, S]) {
      g.beginPath();
      for (let x = 0; x <= S; x += 8) { const y = y0 + dy + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3 + ph) * amp * .3; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  }
  for (let i = 0; i < 4; i++) { // soft cathedral figure
    const x = r() * S, y = r() * S;
    for (let k = 1; k < 7; k++) { g.strokeStyle = rgba(dark, .07); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 90 + k * 10, 6 + k * 3, 0, 0, 6.3); g.stroke(); }
  }
  return c;
}
const woodTex = (wk, vertical) => canvasTex('w' + wk + vertical, () => woodCanvas(WOODS[wk].hex, WOODS[wk].dark, hash(wk)), { repeat: [2, 2], rot: vertical ? Math.PI / 2 : 0 });
function fabCanvas(hex) {
  const S = 256, c = cv(S, S), g = c.getContext('2d'), r = rng(hash(hex));
  g.fillStyle = hex; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 5200; i++) { const a = r(); g.fillStyle = a > .5 ? 'rgba(255,255,255,' + (.03 + r() * .05) + ')' : 'rgba(0,0,0,' + (.04 + r() * .06) + ')'; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 60; i++) { const y = r() * S; g.fillStyle = 'rgba(0,0,0,.025)'; g.fillRect(0, y, S, 1 + r() * 2); }
  return c;
}
const fabTex = hex => canvasTex('f' + hex, () => fabCanvas(hex), { repeat: [3, 3] });
const fabBump = () => canvasTex('fb', () => { const c = cv(128, 128), g = c.getContext('2d'), r = rng(5); g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 3000; i++) { const v = 110 + Math.floor(r() * 50); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 128, r() * 128, 2, 2); } return c; }, { repeat: [6, 6], linear: true });
function plasterTex(col) {
  return canvasTex('pl' + col, () => {
    const c = cv(512, 512), g = c.getContext('2d'), r = rng(hash(col));
    g.fillStyle = col; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 110; i++) {
      const x = r() * 512, y = r() * 512, rad = 40 + r() * 130, gr = g.createRadialGradient(x, y, 0, x, y, rad), d = r() > .5;
      gr.addColorStop(0, d ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 6000; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; g.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
    return c;
  }, { repeat: [3, 1.4] });
}
const floorTex = () => canvasTex('floor', () => {
  const S = 1024, c = cv(S, S), g = c.getContext('2d'), r = rng(77), n = 16, ph = S / n;
  for (let i = 0; i < n; i++) {
    let x = -r() * 400;
    while (x < S) {
      const len = 380 + r() * 360, tone = r(), base = tone > .5 ? '#6A4D35' : '#5A4029';
      g.fillStyle = base; g.fillRect(x, i * ph, len, ph);
      for (let k = 0; k < 24; k++) {
        const yy = i * ph + r() * ph; g.strokeStyle = r() > .5 ? 'rgba(20,10,4,.25)' : 'rgba(255,220,170,.10)'; g.lineWidth = .5 + r();
        g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + len * .3, yy + r() * 3 - 1.5, x + len * .6, yy + r() * 3 - 1.5, x + len, yy); g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, i * ph, 1.5, ph); x += len;
    }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, i * ph, S, 1.5);
  }
  return c;
}, { repeat: [3, 3] });
const stoneTex = () => canvasTex('stone', () => {
  const S = 512, c = cv(S, S), g = c.getContext('2d'), r = rng(31);
  g.fillStyle = '#9C9384'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const t = 140 + r() * 30; g.fillStyle = `rgb(${t + 8},${t},${t - 14})`; g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250);
    for (let k = 0; k < 500; k++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; g.fillRect(i * 256 + r() * 250, j * 256 + r() * 250, 2, 2); }
  }
  return c;
}, { repeat: [5, 5] });
function rugTex(col) {
  return canvasTex('rug' + col, () => {
    const c = cv(512, 512), g = c.getContext('2d'), r = rng(hash(col));
    g.fillStyle = col; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 512; i += 2) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, i, 512, 1); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; g.fillRect(r() * 512, r() * 512, 1.6, 1.6); }
    g.strokeStyle = 'rgba(231,211,161,.32)'; g.lineWidth = 5; g.strokeRect(34, 34, 444, 444);
    g.strokeStyle = 'rgba(231,211,161,.16)'; g.lineWidth = 2; g.strokeRect(52, 52, 408, 408);
    return c;
  });
}
function artTex(seed) {
  return canvasTex('art' + seed, () => {
    const c = cv(400, 500), g = c.getContext('2d'), r = rng(seed * 97 + 5);
    const pals = [['#E9DFC9', '#C2A869', '#2E3E37', '#9C4A2F'], ['#1E2B26', '#C7A96C', '#E8E0CE', '#6B7A62'], ['#D7C7A5', '#4A5B4E', '#B1623F', '#161C19']][seed % 3];
    g.fillStyle = pals[0]; g.fillRect(0, 0, 400, 500);
    g.fillStyle = pals[1]; g.beginPath(); g.arc(200, 210, 110 + r() * 40, 0, 7); g.fill();
    g.fillStyle = pals[2]; g.fillRect(0, 330 + r() * 40, 400, 200);
    g.fillStyle = pals[3]; g.beginPath(); g.arc(130 + r() * 150, 330, 46, Math.PI, 0); g.fill();
    g.strokeStyle = pals[2]; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 90); g.lineTo(360, 90); g.stroke();
    return c;
  });
}
const glowTex = () => canvasTex('glow', () => { const c = cv(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,236,200,.28)'); gr.addColorStop(.5, 'rgba(255,236,200,.08)'); gr.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; });

/* =====================================================================
   MATERIALS
   ===================================================================== */
function mats(wk, fk) {
  const std = o => new T.MeshStandardMaterial(o);
  const fc = FAB[fk] || FAB.none, ac = ACC[fk] || ACC.none;
  const fabric = c => std({ map: fabTex(c), bumpMap: fabBump(), bumpScale: .12, roughness: .96, envMapIntensity: .55 });
  const M = {
    wood: std({ map: woodTex(wk, 0), roughness: .5, envMapIntensity: .9 }),
    woodV: std({ map: woodTex(wk, 1), roughness: .5, envMapIntensity: .9 }),
    fab: fabric(fc), acc: fabric(ac), white: fabric('#E6E0D2'), dark: fabric('#25302A'), rust: fabric('#9C4A2F'),
    brass: std({ color: 0xC9A55E, metalness: 1, roughness: .28 }),
    iron: std({ color: 0x1b1c1b, metalness: .7, roughness: .45 }),
    ceramic: std({ color: 0xE5DECE, roughness: .32 }),
    clay: std({ color: 0xA45F3E, roughness: .8 }),
    stone: std({ color: 0x8C8A82, roughness: .9 }),
    paper: std({ color: 0xD9D1BD, roughness: .9 }),
    shade: std({ color: 0xEADFC6, emissive: 0xF3D9A0, emissiveIntensity: .15, side: T.DoubleSide, roughness: 1 }),
    leaf: [std({ color: 0x2F5A36, roughness: .55 }), std({ color: 0x3C6B3F, roughness: .55 }), std({ color: 0x264A2E, roughness: .6 })],
    twig: std({ color: 0x4A3626, roughness: .8 }),
    book: ['#2F4A3B', '#7B2F2A', '#D9CDB1', '#1F2A44', '#A98B4F', '#3A3A38', '#B5703E'].map(c => std({ color: c, roughness: .8 }))
  };
  M.shade.userData.shade = true;
  return M;
}

/* =====================================================================
   GEOMETRY HELPERS
   ===================================================================== */
function boxG(w, h, d) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, sc = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * sc[f][0], uv.getY(k) * sc[f][1]); }
  uv.needsUpdate = true; return g;
}
function rrShape(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.max(.002, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3));
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function rbG(w, h, d, r, b) {
  b = Math.min(b, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const g = new T.ExtrudeGeometry(rrShape(w - 2 * b, h - 2 * b, r - b), { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 });
  g.center(); return g;
}
const mk = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); return m; };
const bx = (p, w, h, d, mat, x, y, z) => { const m = mk(boxG(w, h, d), mat, x, y + h / 2, z); p.add(m); return m; };
const rbx = (p, w, h, d, r, mat, x, y, z, b) => { const m = mk(rbG(w, h, d, r, b || .014), mat, x, y + h / 2, z); p.add(m); return m; };
const rbt = (p, w, d, h, r, mat, x, y, z) => { const g = rbG(w, d, h, r, Math.min(.012, h / 2.3)); g.rotateX(-Math.PI / 2); const m = mk(g, mat, x, y + h / 2, z); p.add(m); return m; };
const cyl = (p, rt, rb, h, mat, x, y, z, seg = 28) => { const m = mk(new T.CylinderGeometry(rt, rb, h, seg), mat, x, y + h / 2, z); p.add(m); return m; };
const leg = (p, mat, x, y, z, h, rt, rb) => { const g = new T.CylinderGeometry(rt * 1.414, rb * 1.414, h, 4, 1); g.rotateY(Math.PI / 4); const m = mk(g, mat, x, y + h / 2, z); p.add(m); return m; };
const knob = (p, M, x, y, z) => p.add(mk(new T.SphereGeometry(.015, 16, 12), M.brass, x, y, z));
const pullBar = (p, M, x, y, z, len, vertical) => { const m = mk(new T.CylinderGeometry(.006, .006, len, 12), M.brass, x, y, z); if (!vertical) m.rotation.z = Math.PI / 2; p.add(m); const s = vertical ? [0, len / 2 - .01] : [len / 2 - .01, 0]; [-1, 1].forEach(k => { const st = mk(new T.CylinderGeometry(.004, .004, .02, 8), M.brass, x + (vertical ? 0 : k * s[0]), y + (vertical ? k * s[1] : 0), z - .01); st.rotation.x = Math.PI / 2; p.add(st); }); };
const lathe = (pts, mat, seg = 32) => mk(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), seg), mat);

/* ----- decor ----- */
function vase(M, h = .3, mat) {
  const g = new T.Group(), s = h / .26;
  const m = lathe([[0, 0], [.03, 0], [.052, .03], [.062, .1], [.045, .19], [.026, .235], [.03, .26], [.024, .26]].map(q => [q[0] * s, q[1] * s]), mat || M.ceramic); m.material.side = T.DoubleSide; g.add(m);
  const r = rng(Math.round(h * 1000));
  for (let i = 0; i < 5; i++) { const L = .3 + r() * .2, st = mk(new T.CylinderGeometry(.0025, .003, L, 5), M.twig, 0, h + L * .42, 0); st.rotation.z = (r() - .5) * .8; st.rotation.x = (r() - .5) * .8; g.add(st); const tip = mk(new T.SphereGeometry(.014, 8, 6), M.leaf[i % 3], Math.sin(st.rotation.z) * -L * .5, h + L * .84, Math.sin(st.rotation.x) * L * .5); tip.scale.set(1, 1.8, 1); g.add(tip); }
  return g;
}
function bowl(M, r = .09) { const g = lathe([[0, 0], [r * .55, 0], [r, r * .55], [r * .96, r * .62], [r * .5, r * .2], [0, r * .14]], M.brass, 36); g.material.side = T.DoubleSide; return g; }
function books(M, n = 3, seed = 1) { const g = new T.Group(), r = rng(seed); let y = 0; for (let i = 0; i < n; i++) { const w = .2 + r() * .08, d = .14 + r() * .05, h = .025 + r() * .02, m = bx(g, w, h, d, M.book[Math.floor(r() * M.book.length)], (r() - .5) * .02, y, (r() - .5) * .02); m.rotation.y = (r() - .5) * .3; y += h; } return g; }
function plant(M, h = 1.1, seed = 3) {
  const g = new T.Group(), r = rng(seed);
  const pot = lathe([[0, 0], [.13, 0], [.17, .05], [.19, .28], [.17, .3], [.0, .29]], M.clay); pot.material = M.clay.clone(); pot.material.side = T.DoubleSide; g.add(pot);
  const trunk = cyl(g, .012, .018, h * .6, M.twig, 0, .28, 0, 8);
  for (let i = 0; i < 34; i++) {
    const y = .55 + r() * (h - .5), a = r() * 6.283, d = .06 + r() * .2 * (y / h + .3), s = .7 + r() * .6;
    const leaf = mk(new T.SphereGeometry(1, 10, 8), M.leaf[i % 3], Math.cos(a) * d, y, Math.sin(a) * d);
    leaf.scale.set(.085 * s, .018 * s, .15 * s); leaf.rotation.y = -a + Math.PI / 2; leaf.rotation.x = -.4 - r() * .5; g.add(leaf);
  }
  return g;
}
function floorLamp(M, light) {
  const g = new T.Group();
  cyl(g, .14, .15, .02, M.brass, 0, 0, 0); cyl(g, .008, .008, 1.5, M.brass, 0, .02, 0, 10);
  const sh = mk(new T.CylinderGeometry(.16, .22, .3, 36, 1, true), M.shade, 0, 1.55, 0); g.add(sh);
  if (light) { const pl = new T.PointLight(0xffb56b, 0, 8, 2); pl.position.set(0, 1.5, .05); pl.userData.lamp = true; g.add(pl); }
  return g;
}
function tableLamp(M, s = 1) {
  const g = new T.Group();
  g.add(lathe([[0, 0], [.07 * s, 0], [.09 * s, .06 * s], [.07 * s, .17 * s], [.02 * s, .24 * s], [0, .24 * s]], M.ceramic));
  g.add(mk(new T.CylinderGeometry(.1 * s, .15 * s, .2 * s, 28, 1, true), M.shade, 0, .34 * s, 0));
  return g;
}
function artFrame(M, w, h, seed) {
  const g = new T.Group();
  bx(g, w + .06, h + .06, .035, M.brass, 0, 0, 0).position.y = 0;
  const pl = mk(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: artTex(seed), roughness: .9 }), 0, 0, .019); g.add(pl);
  g.children[0].position.y = 0; return g;
}

/* =====================================================================
   FURNITURE BUILDERS   (W = x, D = z, H = y; front faces +z; y = 0 is floor)
   ===================================================================== */
const B = {};
B.sofa = (W, D, H, M, o = {}) => {
  const g = new T.Group(), n = o.seats || (W > 1.9 ? 3 : W > 1.45 ? 2 : 1), aw = o.armW || .2, legH = .14, baseH = .2, bt = .2;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = leg(g, M.woodV, sx * (W / 2 - .15), 0, sz * (D / 2 - .15), legH + .03, .02, .028); l.rotation.z = sx * .07; l.rotation.x = -sz * .07; });
  rbx(g, W, baseH, D, .05, M.fab, 0, legH, 0);
  rbx(g, W - .02, H - legH - baseH + .02, bt, .07, M.fab, 0, legH + baseH - .02, -(D / 2 - bt / 2));
  [-1, 1].forEach(sx => rbx(g, aw, .64 - legH - baseH + .03, D - .02, .09, M.fab, sx * (W / 2 - aw / 2), legH + baseH - .03, 0));
  const Wi = W - 2 * aw, cw = Wi / n, sd = D - bt - .04, top = legH + baseH;
  for (let i = 0; i < n; i++) {
    const x = -Wi / 2 + cw * (i + .5);
    rbx(g, cw - .012, .15, sd, .05, M.fab, x, top, D / 2 - sd / 2 - .005, .022);
    const ch = Math.max(.3, H - top - .1), bc = rbx(g, cw - .02, ch, .2, .1, M.fab, x, top + .1, -(D / 2 - bt - .07), .04); bc.rotation.x = -.2;
  }
  const pl = (x, rz) => { const p = rbx(g, .42, .4, .13, .1, M.acc, x, top + .15, -(D / 2 - bt - .14), .05); p.rotation.x = -.28; p.rotation.z = rz; };
  if (n > 1) { pl(-Wi / 2 + .26, .18); pl(Wi / 2 - .26, -.15); } else pl(.0, .1);
  return g;
};
B.armchair = (W, D, H, M) => B.sofa(W, D, H, M, { seats: 1, armW: .15 });
B.coffee = (W, D, H, M) => {
  const g = new T.Group();
  rbt(g, W, D, .035, .08, M.wood, 0, H - .035, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => leg(g, M.woodV, sx * (W / 2 - .07), 0, sz * (D / 2 - .07), H - .035, .022, .018));
  const n = 6; for (let i = 0; i < n; i++) bx(g, W - .2, .02, (D - .16) / n - .012, M.wood, 0, .12, -(D - .16) / 2 + (D - .16) / n * (i + .5));
  bx(g, W - .2, .06, .03, M.wood, 0, .1, D / 2 - .06); bx(g, W - .2, .06, .03, M.wood, 0, .1, -D / 2 + .06);
  const bk = books(M, 3, 5); bk.position.set(-W * .22, H, .02); g.add(bk);
  const bw = bowl(M, .1); bw.position.set(W * .2, H, .0); g.add(bw);
  const v = vase(M, .22); v.position.set(W * .05, H, -D * .22); g.add(v);
  return g;
};
B.side = (W, D, H, M) => {
  const g = new T.Group(), r = W / 2;
  cyl(g, r, r, .03, M.wood, 0, H - .03, 0, 48); cyl(g, .04, .05, H - .08, M.woodV, 0, .04, 0, 24); cyl(g, r * .62, r * .66, .04, M.wood, 0, 0, 0, 40);
  const l = tableLamp(M, .8); l.position.set(0, H, 0); g.add(l);
  return g;
};
B.bed = (W, D, H, M) => {
  const g = new T.Group(), z0 = -D / 2;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => leg(g, M.woodV, sx * (W / 2 - .05), 0, sz * (D / 2 - .05), .16, .035, .03));
  rbx(g, W, .2, D, .02, M.wood, 0, .14, 0, .01);
  rbx(g, W - .1, .26, D - .16, .05, M.white, 0, .34, .04, .03);
  const n = Math.floor((W + .08) / .09), sw = (W + .08) / n;
  for (let i = 0; i < n; i++) bx(g, sw - .02, H - .12, .03, M.woodV, -(W + .08) / 2 + sw * (i + .5), .1, z0 + .03);
  bx(g, W + .1, .07, .06, M.wood, 0, H - .07, z0 + .03); bx(g, W + .1, .09, .06, M.wood, 0, .26, z0 + .03);
  [-1, 1].forEach(sx => bx(g, .07, H, .07, M.woodV, sx * (W / 2 + .03), 0, z0 + .04));
  [-.3, .3].forEach((x, i) => { const p = rbx(g, .62, .17, .4, .07, M.white, x * W / .6 * .5, .6, z0 + .45, .06); p.rotation.x = .32; });
  const d = rbx(g, W - .04, .09, D * .6, .05, M.fab, 0, .56, z0 + D * .3 + .35, .035); d.position.y += .01;
  rbx(g, W - .12, .07, .45, .035, M.acc, 0, .66, D / 2 - .42, .03);
  return g;
};
B.night = (W, D, H, M) => {
  const g = new T.Group(), lh = .16;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => leg(g, M.woodV, sx * (W / 2 - .04), 0, sz * (D / 2 - .04), lh + .02, .02, .014));
  bx(g, W - .02, H - lh - .03, D - .02, M.wood, 0, lh, 0);
  rbt(g, W + .02, D + .02, .03, .01, M.wood, 0, H - .03, 0);
  const dh = (H - lh - .03 - .05) / 2;
  [0, 1].forEach(i => { bx(g, W - .045, dh - .012, .02, M.woodV, 0, lh + .02 + i * dh, D / 2); knob(g, M, 0, lh + .02 + i * dh + dh / 2, D / 2 + .022); });
  const l = tableLamp(M, .7); l.position.set(-W * .15, H, -D * .1); g.add(l);
  const bk = books(M, 2, 9); bk.scale.setScalar(.7); bk.position.set(W * .2, H, .02); g.add(bk);
  return g;
};
B.wardrobe = (W, D, H, M) => {
  const g = new T.Group(), ph = .09;
  bx(g, W - .06, ph, D - .06, M.wood, 0, 0, 0);
  bx(g, W, H - ph - .04, D, M.wood, 0, ph, 0); bx(g, W + .04, .04, D + .03, M.wood, 0, H - .04, 0);
  const dw = W / 2 - .02, dh = H - ph - .12;
  [-1, 1].forEach(sx => {
    const x = sx * (W / 4);
    bx(g, dw, dh, .025, M.wood, x, ph + .04, D / 2 + .004);
    bx(g, dw - .16, dh - .22, .014, M.woodV, x, ph + .15, D / 2 + .026);
    pullBar(g, M, sx * .03, ph + dh * .5, D / 2 + .06, .22, true);
  });
  return g;
};
B.dresser = (W, D, H, M) => {
  const g = new T.Group(), lh = .15;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = leg(g, M.woodV, sx * (W / 2 - .07), 0, sz * (D / 2 - .06), lh + .02, .028, .018); l.rotation.z = sx * .06; });
  bx(g, W - .02, H - lh - .03, D - .02, M.wood, 0, lh, 0);
  rbt(g, W + .03, D + .03, .03, .012, M.wood, 0, H - .03, 0);
  const rows = 3, cols = 2, ih = H - lh - .03 - .04, dh = ih / rows, dw = (W - .06) / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = -W / 2 + .03 + dw * (c + .5), y = lh + .02 + dh * r;
    bx(g, dw - .012, dh - .014, .022, M.woodV, x, y, D / 2 - .005); knob(g, M, x, y + dh * .5, D / 2 + .027);
  }
  const l = tableLamp(M, .8); l.position.set(-W * .32, H, -D * .1); g.add(l);
  const v = vase(M, .26); v.position.set(W * .3, H, 0); g.add(v);
  const bk = books(M, 3, 14); bk.position.set(W * .02, H, .02); g.add(bk);
  return g;
};
B.chair = (W, D, H, M) => {
  const g = new T.Group(), sh = .45, rake = -.08, zc = -(D / 2 - .04), zAt = y => zc + (y - H / 2) * rake * -1 * -1;
  const zRear = y => zc + (y - H / 2) * Math.sin(rake);
  [-1, 1].forEach(sx => {
    const p = leg(g, M.woodV, sx * (W / 2 - .03), 0, zc, H, .018, .022); p.rotation.x = rake;
    leg(g, M.woodV, sx * (W / 2 - .03), 0, D / 2 - .04, sh, .016, .023);
    bx(g, .025, .035, D - .08, M.wood, sx * (W / 2 - .03), .2, 0);
  });
  bx(g, W - .06, .035, .025, M.wood, 0, .2, D / 2 - .04); bx(g, W - .06, .035, .025, M.wood, 0, .2, zRear(.2));
  rbt(g, W, D, .04, .02, M.wood, 0, sh - .04, 0);
  rbx(g, W - .05, .05, D - .07, .03, M.fab, 0, sh, 0, .02);
  bx(g, W - .06, .06, .026, M.wood, 0, H - .08, zRear(H - .05));
  const bp = rbx(g, W - .12, .2, .035, .05, M.fab, 0, H - .34, zRear(H - .22) + .035, .015); bp.rotation.x = rake;
  return g;
};
B.dining = (W, D, H, M) => {
  const g = new T.Group();
  rbt(g, W, D, .045, .035, M.wood, 0, H - .045, 0);
  [-1, 1].forEach(sx => {
    const x = sx * (W / 2 - .38);
    [-1, 1].forEach(sz => bx(g, .075, H - .045, .095, M.woodV, x, 0, sz * D * .26));
    bx(g, .075, .075, D * .78, M.wood, x, 0, 0); bx(g, .06, .1, D * .6, M.wood, x, H - .15, 0);
  });
  bx(g, W - .7, .1, .1, M.wood, 0, H - .34, 0);
  bx(g, W * .62, .005, .3, M.fab, 0, H, 0);
  [-1, 1].forEach(s => { const cs = cyl(g, .018, .026, .22, M.brass, s * W * .26, H + .005, .02, 18); cyl(g, .004, .004, .08, M.paper, s * W * .26, H + .225, .02, 8); });
  const v = vase(M, .26, M.ceramic); v.position.set(0, H + .005, 0); g.add(v);
  const bw = bowl(M, .11); bw.position.set(-W * .12, H + .005, .02); g.add(bw);
  [[-.2, 1], [.2, 1], [-.2, -1], [.2, -1]].forEach(([k, sz]) => {
    const c = B.chair(.46, .52, .8, M); c.position.set(k * W, 0, sz * (D / 2 + .1)); if (sz > 0) c.rotation.y = Math.PI; g.add(c);
  });
  return g;
};
B.bench = (W, D, H, M) => {
  const g = new T.Group();
  rbt(g, W, D, .05, .025, M.wood, 0, H - .05, 0);
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const l = leg(g, M.woodV, sx * (W / 2 - .12), 0, sz * (D / 2 - .06), H - .04, .028, .022); l.rotation.z = sx * .09; }));
  bx(g, W - .5, .04, .04, M.wood, 0, .14, 0);
  return g;
};
B.desk = (W, D, H, M) => {
  const g = new T.Group();
  rbt(g, W, D, .032, .03, M.wood, 0, H - .032, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = leg(g, M.woodV, sx * (W / 2 - .08), 0, sz * (D / 2 - .08), H - .03, .024, .016); l.rotation.z = sx * .035; l.rotation.x = -sz * .035; });
  bx(g, W - .22, .1, D - .2, M.wood, 0, H - .14, 0);
  bx(g, W * .55, .085, .022, M.woodV, 0, H - .135, D / 2 - .1); pullBar(g, M, 0, H - .092, D / 2 - .075, .16, false);
  const lamp = new T.Group(); cyl(lamp, .07, .08, .015, M.brass, 0, 0, 0); cyl(lamp, .005, .005, .34, M.brass, 0, .015, 0, 8);
  const arm = mk(new T.CylinderGeometry(.005, .005, .3, 8), M.brass, .1, .45, 0); arm.rotation.z = Math.PI / 2 - .3; lamp.add(arm);
  const sh = mk(new T.CylinderGeometry(.03, .09, .1, 24, 1, true), M.shade, .23, .4, 0); sh.rotation.z = .3; lamp.add(sh);
  lamp.position.set(-W * .38, H, -D * .25); g.add(lamp);
  const bk = books(M, 4, 21); bk.position.set(W * .32, H, -D * .2); g.add(bk);
  bx(g, .26, .012, .19, M.paper, 0, H, .05).rotation.y = .1;
  return g;
};
B.shelf = (W, D, H, M) => {
  const g = new T.Group(), n = 5, pb = .07, r = rng(11);
  [-1, 1].forEach(sx => bx(g, .03, H, D, M.woodV, sx * (W / 2 - .015), 0, 0));
  bx(g, W - .06, H - .05, .014, M.woodV, 0, .04, -(D / 2 - .007));
  const gap = (H - pb - .03) / n;
  for (let i = 0; i <= n; i++) {
    const y = pb + i * gap - (i === n ? .0 : 0); bx(g, W - .06, .028, D - .02, M.wood, 0, y - (i === n ? .0 : 0), .0);
    if (i < n) {
      let x = -W / 2 + .06; const end = W / 2 - .06, shelfTop = y + .028;
      if (i === 1) { const v = vase(M, .22); v.position.set(end - .08, shelfTop, 0); g.add(v); }
      const room = (i === 2) ? end - .2 : end;
      while (x < room - .04) { const w = .022 + r() * .03, h = .18 + r() * Math.min(.14, gap - .24), b = bx(g, w, h, D * .7, M.book[Math.floor(r() * M.book.length)], x + w / 2, shelfTop, -.01); x += w + .002; if (r() > .93) x += .06; }
      if (i === 2) { const bw = bowl(M, .1); bw.position.set(end - .1, shelfTop, 0); g.add(bw); }
    }
  }
  bx(g, W, pb, D - .03, M.wood, 0, 0, 0);
  return g;
};
B.lounger = (W, D, H, M) => {
  const g = new T.Group(), lh = .3, sl = W * .56, xs = W / 2 - sl / 2, bl = W - sl;
  [-1, 1].forEach(sz => {
    bx(g, sl, .06, .05, M.wood, xs, lh, sz * (D / 2 - .03));
    [-1, 1].forEach(sx => leg(g, M.woodV, xs + sx * (sl / 2 - .05), 0, sz * (D / 2 - .03), lh, .026, .02));
  });
  for (let i = 0; i < 12; i++) bx(g, .045, .025, D - .08, M.wood, xs - sl / 2 + .06 + i * ((sl - .12) / 11), lh + .06, 0);
  rbx(g, sl - .02, .1, D - .06, .04, M.fab, xs, lh + .085, 0, .035);
  const ang = Math.asin(clamp((H - lh - .12) / bl, .2, .8)), back = new T.Group();
  back.position.set(xs - sl / 2 + .0, lh + .06, 0); back.rotation.z = -ang;
  [-1, 1].forEach(sz => bx(back, bl, .05, .05, M.wood, -bl / 2, -.025, sz * (D / 2 - .03)));
  for (let i = 0; i < 10; i++) bx(back, .045, .025, D - .08, M.wood, -.05 - i * ((bl - .1) / 9), 0, 0);
  rbx(back, bl - .04, .1, D - .06, .04, M.fab, -bl / 2, .025, 0, .035);
  g.add(back);
  const st = bx(g, .04, .3, .04, M.wood, xs - sl / 2 - .1, lh - .02, D / 2 - .03); st.rotation.z = -.6;
  return g;
};
B.stool = (W, D, H, M) => {
  const g = new T.Group(), r = W / 2;
  cyl(g, r, r * .95, .045, M.wood, 0, H - .045, 0, 40);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, lx = Math.cos(a) * r * .62, lz = Math.sin(a) * r * .62; const l = leg(g, M.woodV, lx, 0, lz, H - .04, .02, .016); l.rotation.z = -Math.sin(a) * .1 * -1; l.rotation.x = Math.cos(a) * .1; l.rotation.z = Math.sin(a) * -.1 * -1 * -1; }
  const ring = mk(new T.TorusGeometry(r * .78, .01, 8, 40), M.wood, 0, H * .38, 0); ring.rotation.x = Math.PI / 2; g.add(ring);
  return g;
};
B.sideboard = (W, D, H, M) => {
  const g = new T.Group(), lh = .17;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = leg(g, M.woodV, sx * (W / 2 - .07), 0, sz * (D / 2 - .06), lh + .02, .028, .016); l.rotation.z = sx * .08; });
  bx(g, W - .02, H - lh - .03, D - .02, M.wood, 0, lh, 0);
  rbt(g, W + .03, D + .03, .03, .012, M.wood, 0, H - .03, 0);
  const ih = H - lh - .03 - .04, bw = (W - .06) / 3, y0 = lh + .02;
  [-1, 1].forEach(s => {
    const x = s * bw, sl = 12;
    bx(g, bw - .014, ih, .02, M.wood, x, y0, D / 2 - .002);
    for (let i = 0; i < sl; i++) bx(g, (bw - .06) / sl - .01, ih - .08, .012, M.woodV, x - (bw - .06) / 2 + (bw - .06) / sl * (i + .5), y0 + .04, D / 2 + .016);
    pullBar(g, M, x - s * (bw / 2 - .05), y0 + ih * .5, D / 2 + .045, .16, true);
  });
  const dh = ih / 3;
  for (let i = 0; i < 3; i++) { bx(g, bw - .014, dh - .014, .022, M.woodV, 0, y0 + i * dh, D / 2 - .002); knob(g, M, 0, y0 + i * dh + dh / 2, D / 2 + .03); }
  [-1, 1].forEach(s => { const v = vase(M, s > 0 ? .3 : .22); v.position.set(s * W * .38, H, 0); g.add(v); });
  const bk = books(M, 3, 8); bk.position.set(-W * .08, H, 0); g.add(bk);
  const l = tableLamp(M, .9); l.position.set(W * .18, H, -D * .08); g.add(l);
  return g;
};
function buildProduct(p, wood, fab) {
  const [W, D, H] = p.dims.map(v => v / 1000), M = mats(wood, fab || p.fab), g = B[p.type](W, D, H, M);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function livingVignette(wood, fab) {
  const M = mats(wood, fab), g = new T.Group();
  const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  put(B.sofa(2.14, .92, .78, M), 0, -.75);
  put(B.coffee(1.1, .6, .38, M), 0, .5);
  put(B.sofa(.78, .84, .76, M, { seats: 1, armW: .15 }), -1.9, .35, .8);
  put(B.side(.45, .45, .52, M), 1.5, -.9);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/* =====================================================================
   STAGES (room / studio), lights, camera
   ===================================================================== */
function envScene() {
  const s = new T.Scene();
  s.add(mk(new T.BoxGeometry(14, 9, 14), new T.MeshBasicMaterial({ color: 0x6d6558, side: T.BackSide }), 0, 3.6, 0));
  const panel = (w, h, x, y, z, ry, rx, i) => { const m = mk(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color().setScalar(i), side: T.DoubleSide }), x, y, z); m.rotation.set(rx, ry, 0); s.add(m); };
  panel(6, 4, 0, 8, 0, 0, Math.PI / 2, 7); panel(4, 3, -6.9, 3, 0, Math.PI / 2, 0, 4); panel(3, 2, 3, 2.6, 6.9, Math.PI, 0, 2.2);
  return s;
}
function getEnv(renderer) {
  if (!renderer.__env) { const pm = new T.PMREMGenerator(renderer); renderer.__env = pm.fromScene(envScene(), .04).texture; pm.dispose(); }
  return renderer.__env;
}
const WALLTYPES = { sofa: .14, bed: .06, wardrobe: .05, dresser: .08, sideboard: .08, shelf: .05, night: .06, desk: .12, armchair: .7, coffee: .9, side: .8, dining: 1, chair: 1, bench: .5, stool: .8, lounger: .9 };

function makeStage(group, opt) {
  const { mode = 'room', mood = 'day', room = 'living', type = 'sofa', seed = 1, renderer, vignette } = opt;
  const scene = new T.Scene();
  scene.environment = getEnv(renderer);
  scene.add(group);
  const box = new T.Box3().setFromObject(group), size = box.getSize(new T.Vector3()), cen = box.getCenter(new T.Vector3());
  const M = mats('oak', 'none');
  const outdoor = room === 'outdoor';
  const stage = { scene, box, size, cen, lamps: [], key: null, hemi: null };

  if (mode === 'room') {
    const gap = vignette ? .35 : (WALLTYPES[type] ?? .6), wallZ = box.min.z - gap;
    const wallCol = ROOMS[room].wall;
    const wallMat = new T.MeshStandardMaterial({ map: plasterTex(wallCol), roughness: .92, envMapIntensity: .5 });
    const wall = mk(new T.PlaneGeometry(26, 7), wallMat, cen.x, 3.5, wallZ); wall.receiveShadow = true; scene.add(wall);
    // panel mouldings
    const frameMat = new T.MeshStandardMaterial({ color: new T.Color(wallCol).offsetHSL(0, 0, .045), roughness: .8, envMapIntensity: .4 });
    if (!outdoor) for (let i = -3; i <= 3; i++) {
      const pw = 1.05, ph = 1.9, x = cen.x + i * 1.35, y0 = .95; const t = .028;
      [[0, y0 + ph / 2 + t / 2 - ph / 2 + ph / 2, pw, t], [0, y0 - ph / 2 + ph / 2 - t / 2 + 0, pw, t]].forEach(() => { });
      const fr = (cx, cy, w, h) => { const m = mk(new T.BoxGeometry(w, h, .02), frameMat, x + cx, cy, wallZ + .011); m.castShadow = true; m.receiveShadow = true; scene.add(m); };
      fr(0, y0 + ph, pw, t); fr(0, y0, pw, t); fr(-pw / 2, y0 + ph / 2, t, ph); fr(pw / 2, y0 + ph / 2, t, ph);
    }
    const bb = mk(new T.BoxGeometry(26, .14, .03), new T.MeshStandardMaterial({ color: new T.Color(wallCol).offsetHSL(0, 0, .06), roughness: .6 }), cen.x, .07, wallZ + .016); bb.castShadow = bb.receiveShadow = true; scene.add(bb);
    // floor
    const floorMat = new T.MeshStandardMaterial({ map: outdoor ? stoneTex() : floorTex(), roughness: outdoor ? .9 : .42, envMapIntensity: .8 });
    const floor = mk(new T.PlaneGeometry(26, 26), floorMat, cen.x, 0, cen.z); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    // rug
    if (!outdoor) {
      const rugCols = ['#8E846B', '#2C3F36', '#3A3B3A', '#6F6246', '#5E3630'], rc = rugCols[seed % rugCols.length];
      const rw = Math.max(2.3, size.x + 1.1), rd = Math.max(1.7, size.z + 1.1);
      const rug = mk(new T.BoxGeometry(rw, .012, rd), new T.MeshStandardMaterial({ map: rugTex(rc), roughness: 1, envMapIntensity: .3 }), cen.x, .006, cen.z + .2); rug.receiveShadow = true; scene.add(rug);
    }
    // props
    const left = (seed % 2) === 0, side = left ? -1 : 1, xe = size.x / 2 + .6;
    const lamp = floorLamp(M, true); lamp.position.set(cen.x + side * xe, 0, wallZ + .5); scene.add(lamp);
    const pl = plant(M, vignette ? 1.5 : 1.15, seed + 2); pl.position.set(cen.x - side * (xe + .15), 0, wallZ + .42); scene.add(pl);
    if (size.y < 1.35) { const art = artFrame(M, vignette ? 1.0 : .8, vignette ? 1.3 : 1.05, seed); art.position.set(cen.x, Math.max(1.55, size.y + .72), wallZ + .03); scene.add(art); }
    scene.traverse(o => { if (o.isMesh && !o.userData.keep) { o.castShadow = o.castShadow || false; } });
    lamp.traverse(o => { if (o.isMesh) o.castShadow = true; if (o.isPointLight) stage.lamps.push(o); });
    pl.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.children.forEach(c => { if (c.type === 'Group' && c !== group) c.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); });
    stage.bg = new T.Color(wallCol).multiplyScalar(.5);
  } else {
    // studio: soft pool of light, round rug, props in a ring
    const R = Math.max(size.x, size.z) * .5;
    const rug = mk(new T.CylinderGeometry(R + .8, R + .8, .012, 64), new T.MeshStandardMaterial({ map: rugTex('#1C2A24'), roughness: 1, envMapIntensity: .25 }), cen.x, .006, cen.z); rug.receiveShadow = true; scene.add(rug);
    const floor = mk(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .5 }), cen.x, .0, cen.z); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const glow = mk(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false }), cen.x, -.002, cen.z); glow.rotation.x = -Math.PI / 2; scene.add(glow);
    const lamp = floorLamp(M, true); lamp.position.set(cen.x - R - 1.0, 0, cen.z - R - .5); scene.add(lamp);
    const pl = plant(M, 1.2, seed + 4); pl.position.set(cen.x + R + .95, 0, cen.z - R - .35); scene.add(pl);
    [lamp, pl].forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = true; if (m.isPointLight) stage.lamps.push(m); }));
    stage.bg = new T.Color(0x0a0f0d);
  }
  scene.background = stage.bg;
  // lights
  const hemi = new T.HemisphereLight(0xfff1de, 0x1a140d, .3); scene.add(hemi); stage.hemi = hemi;
  const key = new T.DirectionalLight(0xfff0dc, 2.4); key.position.set(cen.x + 2.6, 4.6, cen.z + 3.4); key.target.position.copy(cen);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = .5; sc.far = 16;
  key.shadow.bias = -.0005; key.shadow.normalBias = .025; scene.add(key, key.target); stage.key = key;
  applyMood(stage, mood);
  return stage;
}
function applyMood(stage, mood) {
  const day = mood === 'day';
  stage.key.intensity = day ? 1.85 : .55; stage.key.color.set(day ? 0xfff0dc : 0xffa968);
  stage.hemi.intensity = day ? .22 : .09;
  stage.lamps.forEach(l => l.intensity = day ? 0 : 2.4);
  stage.scene.traverse(o => {
    const m = o.material; if (!m) return;
    (Array.isArray(m) ? m : [m]).forEach(mm => {
      if (mm.envMapIntensity !== undefined) { if (mm.userData.e0 === undefined) mm.userData.e0 = mm.envMapIntensity; mm.envMapIntensity = mm.userData.e0 * (day ? .8 : .26); }
      if (mm.userData.shade) mm.emissiveIntensity = day ? .15 : 1.3;
    });
  });
  stage.mood = mood;
}
function fitCamera(cam, stage, az, el, aspect, k = .92, shiftTarget) {
  const { size, cen } = stage, r = .5 * Math.sqrt(size.x * size.x + size.y * size.y + size.z * size.z) * k;
  const vf = cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
  const dist = Math.max(r / Math.sin(vf / 2), r / Math.sin(hf / 2));
  const tgt = new T.Vector3(cen.x, Math.min(size.y * .45, .95), cen.z);
  if (shiftTarget) tgt.add(shiftTarget);
  cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * dist, tgt.y + Math.sin(el) * dist, tgt.z + Math.cos(az) * Math.cos(el) * dist);
  cam.lookAt(tgt); stage.dist = dist; stage.tgt = tgt;
}

/* =====================================================================
   STILL RENDERS (shared renderer + queue + cache)
   ===================================================================== */
let SR = null, glFail = false;
function sharedRenderer() {
  if (SR || glFail) return SR;
  try {
    const canvas = document.createElement('canvas');
    SR = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    SR.outputEncoding = T.sRGBEncoding; SR.toneMapping = T.ACESFilmicToneMapping; SR.shadowMap.enabled = true; SR.shadowMap.type = T.PCFSoftShadowMap; SR.setPixelRatio(1);
  } catch (e) { glFail = true; SR = null; }
  return SR;
}
const imgCache = {};
let queue = Promise.resolve();
function renderStill(spec) {
  const key = JSON.stringify(spec);
  if (imgCache[key]) return Promise.resolve(imgCache[key]);
  return new Promise(res => {
    queue = queue.then(() => new Promise(r => setTimeout(r, 12))).then(() => {
      try {
        const rd = sharedRenderer(); if (!rd) return res(null);
        const p = spec.id ? byId[spec.id] : null;
        const w = spec.w || 640, h = spec.h || 800;
        const grp = spec.vignette ? livingVignette(spec.wood || 'oak', spec.fab || 'moss') : buildProduct(p, spec.wood || p.wood, spec.fab || p.fab);
        const st = makeStage(grp, { mode: spec.mode || 'room', mood: spec.mood || 'day', room: spec.room || (p && p.room) || 'living', type: p ? p.type : 'sofa', seed: spec.seed || (p ? hash(p.id) % 7 : 2), renderer: rd, vignette: spec.vignette });
        rd.setSize(w, h, false); rd.toneMappingExposure = st.mood === 'day' ? 1 : 1.25;
        const cam = new T.PerspectiveCamera(spec.fov || 30, w / h, .1, 60);
        fitCamera(cam, st, spec.az ?? -.5, spec.el ?? .2, w / h, spec.k || .9);
        rd.render(st.scene, cam);
        const url = rd.domElement.toDataURL('image/jpeg', .88);
        st.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
        imgCache[key] = url; res(url);
      } catch (e) { console.error(e); res(null); }
    });
  });
}
const shotIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { shotIO.unobserve(e.target); loadShot(e.target); } }), { rootMargin: '300px' }) : null;
function loadShot(el) {
  const spec = JSON.parse(el.dataset.shot);
  renderStill(spec).then(url => {
    if (!url) { el.classList.add('nogl', 'done'); return; }
    let img = el.querySelector('img'); if (!img) { img = new Image(); img.alt = el.dataset.alt || ''; el.appendChild(img); }
    img.onload = () => { img.classList.add('on'); el.classList.add('done'); }; img.src = url;
  });
}
function hydrate(root = document) { $$('.shot[data-shot]', root).forEach(el => { if (el.dataset.hyd === spec(el)) return; el.dataset.hyd = spec(el); shotIO ? shotIO.observe(el) : loadShot(el); }); }
const spec = el => el.dataset.shot;
function shotHTML(spec, cls = '', name = '') { return `<div class="shot ${cls}" data-name="${name}" data-alt="${name}" data-shot='${JSON.stringify(spec)}'></div>`; }

/* =====================================================================
   LIVE 3D (hero + product viewer)
   ===================================================================== */
function makeLive(canvas, opts) {
  let rd; try { rd = new T.WebGLRenderer({ canvas, antialias: true, alpha: false }); } catch (e) { return null; }
  rd.outputEncoding = T.sRGBEncoding; rd.toneMapping = T.ACESFilmicToneMapping; rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap;
  rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  const L = { rd, canvas, stage: null, cam: new T.PerspectiveCamera(opts.fov || 30, 1, .1, 80), az: opts.az ?? -.5, el: opts.el ?? .2, zoom: 1, visible: true, last: performance.now(), mx: 0, my: 0, idle: 0, drag: false };
  L.setGroup = (grp, mood) => {
    if (L.stage) { L.stage.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    L.stage = makeStage(grp, { ...opts, mood: mood || L.mood || 'evening', renderer: rd });
    L.mood = L.stage.mood; rd.toneMappingExposure = L.mood === 'day' ? 1 : 1.25;
    L.size(); fitCamera(L.cam, L.stage, L.az, L.el, L.cam.aspect, opts.k || .9, opts.shift);
    L.baseDist = L.stage.dist; L.baseTgt = L.stage.tgt.clone();
  };
  L.setMood = m => { L.mood = m; applyMood(L.stage, m); rd.toneMappingExposure = m === 'day' ? 1 : 1.25; L.draw(); };
  L.size = () => {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 400; rd.setSize(w, h, false); L.cam.aspect = w / h;
    if (opts.offset) { const sh = w > 800 ? opts.offset : 0; L.cam.setViewOffset(w, h, -w * sh, 0, w, h); } L.cam.updateProjectionMatrix();
  };
  L.draw = () => {
    if (!L.stage) return;
    const st = L.stage, az = L.az + (opts.sway ? Math.sin(performance.now() / 1000 * .18) * opts.sway + L.mx * .12 : 0), el = L.el + (opts.sway ? L.my * -.03 : 0);
    const d = L.baseDist * L.zoom, t = L.baseTgt;
    L.cam.position.set(t.x + Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * Math.cos(0) * d, t.z + Math.cos(az) * Math.cos(el) * d); L.cam.lookAt(t);
    rd.render(st.scene, L.cam);
  };
  L.loop = now => {
    const dt = Math.min(.05, (now - L.last) / 1000); L.last = now;
    if (L.visible && !document.hidden) {
      if (opts.auto && !L.drag) { L.idle += dt; if (L.idle > (opts.resume ?? 0)) L.az += dt * opts.auto; }
      L.draw();
    }
    L.raf = requestAnimationFrame(L.loop);
  };
  L.start = () => { if (REDUCED) { L.draw(); return; } L.raf = requestAnimationFrame(L.loop); };
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { L.visible = es[0].isIntersecting; if (L.visible && REDUCED) L.draw(); }).observe(canvas);
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (L.stage) { L.size(); L.draw(); } }).observe(canvas);
  return L;
}

/* =====================================================================
   BAG
   ===================================================================== */
let bag = [];
try { bag = JSON.parse(localStorage.getItem('mira-bag-v2') || '[]').filter(i => byId[i.id]); } catch (e) { bag = []; }
const saveBag = () => { try { localStorage.setItem('mira-bag-v2', JSON.stringify(bag)); } catch (e) {} };
function renderBag() {
  $$('.bagbtn span').forEach(s => s.textContent = bag.length);
  const box = $('#bagItems'); if (!box) return;
  if (!bag.length) { box.innerHTML = '<div class="empty">Your bag is empty.<br><a class="link" href="collections.html" style="margin-top:14px">Choose a room</a></div>'; $('#bagTotal').textContent = '₹0'; return; }
  let total = 0;
  box.innerHTML = bag.map((it, i) => {
    const p = byId[it.id], pr = priceFor(p, it.wood); total += pr;
    return `<div class="bi">${shotHTML({ id: p.id, wood: it.wood, fab: it.fab, w: 220, h: 220, room: p.room }, '', p.name)}<div><b>${p.name}</b><small>${WOODS[it.wood].name}${p.fab !== 'none' ? ' · ' + FABN[it.fab] : ''}</small><span class="num">${inr(pr)}</span></div><button class="x" data-rm="${i}" aria-label="Remove ${p.name}">×</button></div>`;
  }).join('');
  $('#bagTotal').textContent = inr(total); hydrate(box);
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
const openBag = () => { $('#drawer').classList.add('open'); $('#scrim').classList.add('on'); renderBag(); };
const closeBag = () => { $('#drawer').classList.remove('open'); $('#scrim').classList.remove('on'); };

/* =====================================================================
   CHROME (header / footer / drawer)
   ===================================================================== */
const logoSVG = () => `<svg class="logo" viewBox="0 0 56 56" aria-hidden="true"><path class="l-arch" d="M10 50V26a18 18 0 0 1 36 0v24"/><path class="l-m" d="M19 42V25l9 11 9-11v17"/><path class="l-floor" d="M5 50h46"/><circle class="l-dot" cx="28" cy="14.5" r="1.7"/></svg>`;
function chrome(page) {
  const cnt = r => PRODUCTS.filter(p => p.room === r).length;
  const rooms = Object.entries(ROOMS).map(([k, r]) => `<a href="${k}.html">${r.name}<small>${cnt(k)} pieces</small></a>`).join('');
  const nav = k => page === k || (k === 'collections' && ['collections', 'room', 'product'].includes(page)) ? ' aria-current="page"' : '';
  document.body.insertAdjacentHTML('afterbegin', `
  <div class="curtain" aria-hidden="true"></div>
  <header class="site"><div class="wrap bar">
    <a class="brand" href="index.html" aria-label="Mira Furniture, home">${logoSVG()}<span class="wm"><b>MIRA</b><i>Furniture &amp; Makers</i></span></a>
    <nav class="main" aria-label="Main">
      <div class="has-menu"><a href="collections.html"${nav('collections')}>Collections</a><div class="menu">${rooms}<a href="all.html">All pieces<small>${PRODUCTS.length}</small></a></div></div>
      <a href="atelier.html"${nav('atelier')}>Atelier</a><a href="commission.html"${nav('commission')}>Commission</a>
    </nav>
    <button class="bagbtn" id="bagOpen" type="button">Bag<span>0</span></button>
    <button class="burger" id="burger" type="button" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
  </div></header>
  <div class="mnav" id="mnav" aria-hidden="true"><a href="index.html">Home</a><a href="collections.html">Collections</a>${Object.entries(ROOMS).map(([k, r]) => `<a class="sub" href="${k}.html">${r.name}</a>`).join('')}<a href="atelier.html">Atelier</a><a href="commission.html">Commission</a></div>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="site"><div class="wrap">
    <div class="grid4">
      <div><a class="brand" href="index.html">${logoSVG()}<span class="wm"><b>MIRA</b><i>Furniture &amp; Makers</i></span></a><p class="sm">Solid-wood furniture, drawn and made to order by four makers in one workshop. Showroom visits by appointment, Tuesday to Saturday.</p></div>
      <div><h4>Collections</h4><ul>${Object.entries(ROOMS).map(([k, r]) => `<li><a href="${k}.html">${r.name}</a></li>`).join('')}</ul></div>
      <div><h4>Studio</h4><ul><li><a href="atelier.html">Atelier</a></li><li><a href="commission.html">Commission</a></li><li><a href="all.html">All pieces</a></li><li><a href="collections.html">Choose a room</a></li></ul></div>
      <div><h4>Timber</h4><ul>${Object.entries(WOODS).map(([k, w]) => `<li><a href="all.html#${k}">${w.name}</a></li>`).join('')}</ul></div>
    </div>
    <div class="big" aria-hidden="true">MIRA</div>
    <div class="legal"><span>© Mira Furniture &amp; Makers</span><span>Every piece signed by the maker who built it.</span></div>
  </div></footer>
  <div class="scrim" id="scrim"></div>
  <aside class="drawer" id="drawer" aria-label="Your bag"><header><h3>Your bag</h3><button class="x" id="bagClose" aria-label="Close bag">×</button></header><div class="items" id="bagItems"></div><div class="total"><span>Estimate</span><span id="bagTotal">₹0</span></div><button class="btn solid" id="toQuote" type="button" style="justify-content:center">Request a quote <span class="arr">→</span></button><p class="note" style="margin-top:12px">Prices include delivery within 50 km of the workshop.</p></aside>
  <div class="toast" id="toast" role="status"></div>`);
  $('#bagOpen').addEventListener('click', openBag); $('#bagClose').addEventListener('click', closeBag); $('#scrim').addEventListener('click', closeBag);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeBag(); closeMenu(); } });
  $('#bagItems').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { bag.splice(+b.dataset.rm, 1); saveBag(); renderBag(); } });
  $('#toQuote').addEventListener('click', () => { if (!bag.length) return toast('Add a piece first'); go('commission.html#from-bag'); });
  const mn = $('#mnav'), bg = $('#burger');
  window.closeMenu = () => { mn.classList.remove('open'); bg.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); mn.setAttribute('aria-hidden', 'true'); };
  bg.addEventListener('click', () => { const o = !mn.classList.contains('open'); mn.classList.toggle('open', o); bg.classList.toggle('open', o); bg.setAttribute('aria-expanded', o); mn.setAttribute('aria-hidden', !o); });
  // hide header on scroll down
  let ly = 0; const hd = $('header.site');
  addEventListener('scroll', () => { const y = scrollY; hd.classList.toggle('hide', y > ly && y > 240 && !mn.classList.contains('open')); ly = y; }, { passive: true });
  renderBag();
}

/* page transitions */
function go(url) {
  const c = $('.curtain'); closeBag();
  if (!c || REDUCED) { location.href = url; return; }
  c.classList.add('leave'); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('go')));
  setTimeout(() => { location.href = url; }, 560);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank') return;
  const h = a.getAttribute('href'); if (!h || /^(https?:|mailto:|tel:|#)/.test(h) || !/\.html/.test(h)) return;
  e.preventDefault(); go(h);
});
addEventListener('pageshow', e => { if (e.persisted) { const c = $('.curtain'); if (c) c.classList.remove('leave', 'go'); } });

/* =====================================================================
   MOTION: reveal, split text, scrub words, counters, parallax, tilt, magnetic
   ===================================================================== */
function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
}
let revIO;
function reveal(root = document) {
  if (REDUCED || !('IntersectionObserver' in window)) return;
  revIO = revIO || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); e.target.classList.add('in'); revIO.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv', root).forEach((el, i) => {
    if (el.dataset.rv) return; el.dataset.rv = 1;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * .92) { el.classList.add('pre'); revIO.observe(el); } else el.classList.add('in');
  });
}
function scrub() {
  $$('.statement[data-scrub]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="sw" aria-hidden="true">${w}</span>`).join(' ');
    const sw = $$('.sw', el); const upd = () => { const r = el.getBoundingClientRect(), p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .35), 0, 1); const n = Math.round(p * sw.length * 1.15); sw.forEach((s, i) => s.classList.toggle('on', i < n)); };
    upd(); addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    if (REDUCED) sw.forEach(s => s.classList.add('on'));
  });
}
function counters() {
  if (REDUCED || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suf || '', t0 = performance.now(), dur = 1700;
    const tick = n => { const p = clamp((n - t0) / dur, 0, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3))); el.textContent = v + suf; if (p < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => io.observe(el));
}
function parallax() {
  if (REDUCED) return; const els = $$('[data-par]'); if (!els.length) return;
  let tick = false; const upd = () => { tick = false; els.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return; const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; el.style.transform = `translate3d(0,${(-p * (+el.dataset.par)).toFixed(1)}px,0)`; }); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
}
function tilt(root = document) {
  if (REDUCED || !matchMedia('(hover:hover)').matches) return;
  $$('.card .frame', root).forEach(f => {
    if (f.dataset.tilt) return; f.dataset.tilt = 1;
    f.addEventListener('pointermove', e => { const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; f.style.transform = `perspective(900px) rotateX(${((.5 - y) * 6).toFixed(2)}deg) rotateY(${((x - .5) * 8).toFixed(2)}deg) translateZ(0)`; f.style.setProperty('--mx', x * 100 + '%'); f.style.setProperty('--my', y * 100 + '%'); });
    f.addEventListener('pointerleave', () => { f.style.transform = ''; });
  });
}
function magnetic() {
  if (REDUCED || !matchMedia('(hover:hover)').matches) return;
  $$('.mag').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px)`; }); b.addEventListener('pointerleave', () => b.style.transform = ''); });
}
function progressLine() {
  $$('.process').forEach(el => {
    if (!$('.fill', el)) el.insertAdjacentHTML('afterbegin', '<span class="fill"></span>');
    const steps = $$('div', el); const upd = () => { const r = el.getBoundingClientRect(), p = clamp((innerHeight * .8 - r.top) / (Math.min(r.height, 500) + 100), 0, 1); el.style.setProperty('--p', p); steps.forEach((s, i) => s.classList.toggle('on', p >= (i / steps.length) + .02)); };
    upd(); addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
  });
}

/* =====================================================================
   CARD + SHARED RENDERERS
   ===================================================================== */
function card(p, wood) {
  const w = wood && wood !== 'any' ? wood : p.wood, pr = priceFor(p, w);
  return `<a class="card rv" href="product.html#${p.id}${w !== p.wood ? '' : ''}" data-wood="${w}">
    <div class="frame"><span class="tag">${ROOMS[p.room].name}</span>${shotHTML({ id: p.id, wood: w, fab: p.fab, w: 640, h: 800, room: p.room }, '', p.name)}</div>
    <div class="info"><div><h3>${p.name}</h3><p class="sub"><i class="sw-dot" style="background:${WOODS[w].hex}"></i>${WOODS[w].name} · ${p.weeks} weeks</p></div><span class="price num">${inr(pr)}</span></div></a>`;
}
function woodSwatch(wk, size = 80) {
  const c = woodCanvas(WOODS[wk].hex, WOODS[wk].dark, hash(wk)), o = cv(size, size); o.getContext('2d').drawImage(c, 0, 0, 512, 512, 0, 0, size, size); return o.toDataURL('image/jpeg', .85);
}
const woodPanelURL = (() => { const m = {}; return wk => m[wk] || (m[wk] = woodCanvas(WOODS[wk].hex, WOODS[wk].dark, hash(wk) + 1).toDataURL('image/jpeg', .9)); })();
function fabSwatch(k) { return fabCanvas(FAB[k]).toDataURL('image/png'); }

/* =====================================================================
   PAGES
   ===================================================================== */
const PAGES = {};

PAGES.home = main => {
  document.body.classList.add('loading-home');
  $$('.split', main).forEach(splitWords);
  // hero
  const cvs = $('#heroCanvas');
  if (cvs && T) {
    const L = makeLive(cvs, { mode: 'room', room: 'living', type: 'sofa', seed: 2, vignette: true, fov: 30, az: -.42, el: .17, sway: .14, k: .8, offset: .12 });
    if (L) {
      L.mood = 'evening'; L.setGroup(livingVignette('oak', 'moss'), 'evening'); L.start();
      addEventListener('pointermove', e => { L.mx = (e.clientX / innerWidth - .5) * 2; L.my = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
      L.draw();
    }
  }
  // featured
  const feat = $('#featured'); if (feat) feat.innerHTML = ['tova-sofa', 'sangat-table', 'nidra-bed', 'veranda-lounger'].map(id => card(byId[id])).join('');
  // accordion
  const acc = $('#acc'); if (acc) acc.innerHTML = Object.entries(ROOMS).map(([k, r]) => `<a class="panel" href="${k}.html" aria-label="${r.name}">${shotHTML({ id: r.hero, w: 700, h: 960, room: k, mood: 'evening', az: -.5, k: .82 }, '', r.name)}<div class="cap"><small>${PRODUCTS.filter(p => p.room === k).length} pieces</small><h3>${r.name}</h3><p>${r.blurb}</p></div></a>`).join('');
  // timbers
  const tb = $('#timbers'); if (tb) tb.innerHTML = Object.entries(WOODS).map(([k, w]) => `<a class="timber rv" href="all.html#${k}"><i style="background-image:url(${woodPanelURL(k)})"></i><div><h3>${w.name}</h3><p>${w.note}</p></div></a>`).join('');
  const mq = $('#mq'); if (mq) { const t = ['European oak', 'American walnut', 'White ash', 'Burmese teak', 'Mortise and tenon', 'Hand-cut dovetails', 'Oil and wax finish', 'Made to order', 'Signed by the maker']; mq.innerHTML = [...t, ...t].map(s => `<span>${s}</span>`).join(''); }
};

PAGES.collections = main => {
  const el = $('#roomGrid');
  el.innerHTML = Object.entries(ROOMS).map(([k, r]) => {
    const items = PRODUCTS.filter(p => p.room === k), from = Math.min(...items.map(p => p.price));
    return `<a class="r rv" href="${k}.html">${shotHTML({ id: r.hero, w: 760, h: 950, room: k, mood: 'evening', k: .84 }, '', r.name)}<span class="go" aria-hidden="true">→</span><div class="cap"><h3>${r.name}</h3><p>${r.blurb}</p><div class="meta"><span>${items.length} pieces</span><span>from ${inr(from)}</span></div></div></a>`;
  }).join('');
  const tb = $('#timbers'); tb.innerHTML = Object.entries(WOODS).map(([k, w]) => `<a class="timber rv" href="all.html#${k}"><i style="background-image:url(${woodPanelURL(k)})"></i><div><h3>${w.name}</h3><p>${w.note}</p></div></a>`).join('');
};

PAGES.room = main => {
  const key = main.dataset.room, isAll = key === 'all';
  let woodF = 'any', sortBy = 'featured';
  const h = (location.hash || '').slice(1); if (WOODS[h]) woodF = h;
  const hero = isAll ? byId['tova-sofa'] : byId[ROOMS[key].hero];
  const wrap = $('#roomHero'); wrap.insertAdjacentHTML('afterbegin', shotHTML({ id: hero.id, w: 1600, h: 800, room: hero.room, mood: 'evening', az: -.5, k: .9 }, '', ''));
  const sh = $('.shot', wrap); sh.setAttribute('data-par', ''); sh.dataset.par = '60';
  const bar = $('#filters');
  bar.innerHTML = `<span class="kicker" style="margin-right:8px">Timber</span>${['any', ...Object.keys(WOODS)].map(k => `<button class="chip" type="button" data-f="${k}" aria-pressed="${k === woodF}">${k === 'any' ? 'Any' : WOODS[k].name}</button>`).join('')}<select id="sortSel" aria-label="Sort"><option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="fast">Quickest to make</option></select>`;
  const grid = $('#grid'), count = $('#count');
  const fill = () => {
    let items = PRODUCTS.filter(p => isAll || p.room === key);
    if (sortBy === 'low') items = [...items].sort((a, b) => priceFor(a, woodF === 'any' ? a.wood : woodF) - priceFor(b, woodF === 'any' ? b.wood : woodF));
    if (sortBy === 'high') items = [...items].sort((a, b) => priceFor(b, woodF === 'any' ? b.wood : woodF) - priceFor(a, woodF === 'any' ? a.wood : woodF));
    if (sortBy === 'fast') items = [...items].sort((a, b) => a.weeks - b.weeks);
    grid.innerHTML = items.map(p => card(p, woodF)).join(''); count.textContent = items.length + ' pieces';
    hydrate(grid); reveal(grid); tilt(grid);
  };
  bar.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; woodF = b.dataset.f; $$('[data-f]', bar).forEach(x => x.setAttribute('aria-pressed', x.dataset.f === woodF)); fill(); });
  $('#sortSel').addEventListener('change', e => { sortBy = e.target.value; fill(); });
  $('#roomLinks').innerHTML = (isAll ? '' : '<a href="all.html">All pieces</a>') + Object.entries(ROOMS).filter(([k]) => k !== key).map(([k, r]) => `<a href="${k}.html">${r.name}</a>`).join('');
  fill();
};

PAGES.product = main => {
  const id = (location.hash || '').slice(1), p = byId[id] || PRODUCTS[0];
  document.title = p.name + ' · Mira Furniture';
  const st = { wood: p.wood, fab: p.fab, mood: 'day' };
  const m = MAKERS[p.maker], rel = PRODUCTS.filter(x => x.room === p.room && x.id !== p.id).slice(0, 4);
  const fabKeys = p.fab === 'none' ? [] : ['moss', 'rust', 'linen', 'indigo'];
  main.innerHTML = `
  <div class="wrap"><p class="crumbs" style="padding-top:26px"><a href="collections.html">Collections</a> &nbsp;/&nbsp; <a href="${p.room}.html">${ROOMS[p.room].name}</a> &nbsp;/&nbsp; ${p.name}</p>
  <div class="pdp">
    <div class="stage"><div class="viewer" id="viewer"><canvas id="pc"></canvas><div class="load" id="pload">Setting the room…</div>
      <div class="dims num">W ${p.dims[0]} · D ${p.dims[1]} · H ${p.dims[2]} mm</div>
      <div class="zoomb"><button id="zin" aria-label="Zoom in">+</button><button id="zout" aria-label="Zoom out">−</button></div>
      <div class="ui"><div class="hint"><svg viewBox="0 0 24 24"><path d="M3 12h18M17 7l5 5-5 5M7 7l-5 5 5 5"/></svg>Drag to turn</div><div class="mood" role="group" aria-label="Lighting"><button data-m="day" aria-pressed="true">Daylight</button><button data-m="evening" aria-pressed="false">Evening</button></div></div></div></div>
    <div class="info">
      <span class="kicker">${ROOMS[p.room].name} · Made to order</span><h1>${p.name}</h1>
      <div class="price num" id="pprice">${inr(priceFor(p, st.wood))}</div>
      <p class="desc">${p.desc}</p>
      <div class="opt"><div class="lbl">Timber <span id="woodName">${WOODS[st.wood].name}</span></div><div class="chips" id="woodChips">${Object.keys(WOODS).map(k => `<button class="chipb" type="button" data-w="${k}" aria-pressed="${k === st.wood}" aria-label="${WOODS[k].name}"><i style="background-image:url(${woodSwatch(k)})"></i></button>`).join('')}</div></div>
      ${fabKeys.length ? `<div class="opt"><div class="lbl">Upholstery <span id="fabName">${FABN[st.fab]}</span></div><div class="chips" id="fabChips">${fabKeys.map(k => `<button class="chipb" type="button" data-fb="${k}" aria-pressed="${k === st.fab}" aria-label="${FABN[k]}"><i style="background-image:url(${fabSwatch(k)});background-color:${FAB[k]}"></i></button>`).join('')}</div></div>` : ''}
      <div class="buy"><button class="btn solid mag" id="addBag" type="button" style="justify-content:center">Add to bag <span class="arr">→</span></button><a class="btn ghost" href="commission.html" style="justify-content:center">Ask for a different size</a><p class="note">Includes delivery within 50 km. 30% deposit when you approve the drawing. Made in ${p.weeks} weeks.</p></div>
      <div style="margin-top:36px">
        <details open><summary>Details</summary><div class="body"><dl class="sp"><dt>Size</dt><dd class="num">W ${p.dims[0]} · D ${p.dims[1]} · H ${p.dims[2]} mm</dd><dt>Joinery</dt><dd>${p.joint}</dd><dt>Finish</dt><dd>Hand-rubbed oil and wax, five coats</dd><dt>Making</dt><dd>${p.weeks} weeks from drawing approval</dd></dl></div></details>
        <details><summary>Timber and care</summary><div class="body">Each board is chosen by hand and matched for grain. Wipe with a dry cloth, and re-oil once a year with the oil we send you. Small marks can be sanded out and re-oiled at home.</div></details>
        <details><summary>Delivery</summary><div class="body">Two of us deliver, carry the piece in and place it. We take the packaging away with us. Outside 50 km, delivery is quoted with your drawing.</div></details>
      </div>
      <div class="maker-mini"><div class="mono-ring in">${m.ini}<svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="30"/></svg></div><div><p class="kicker">Made by</p><a href="atelier.html" class="link" style="font-family:var(--serif);font-size:1.5rem;letter-spacing:0;text-transform:none">${m.name}</a><p class="note">${m.role}</p></div></div>
    </div>
  </div>
  <div class="head rv"><div><span class="kicker">Also for the ${ROOMS[p.room].name.toLowerCase()}</span><h2>Goes well with</h2></div><a class="link" href="${p.room}.html">All ${ROOMS[p.room].name.toLowerCase()} pieces</a></div>
  <div class="grid" id="rel" style="padding-bottom:100px">${rel.map(x => card(x)).join('')}</div></div>`;
  const cvs = $('#pc'); let L = null;
  const rebuild = () => { if (!L) return; L.setGroup(buildProduct(p, st.wood, st.fab), st.mood); };
  if (T) {
    L = makeLive(cvs, { mode: 'studio', room: p.room, type: p.type, seed: hash(p.id) % 7, fov: 30, az: -.55, el: .2, k: 1.3, auto: .22, resume: 3.5 });
    if (L) {
      L.mood = 'day'; rebuild(); L.start(); $('#pload').classList.add('off');
      let sx = 0, sy = 0;
      const v = $('#viewer');
      v.addEventListener('pointerdown', e => { if (e.target.closest('.ui>*,.zoomb')) return; L.drag = true; sx = e.clientX; sy = e.clientY; v.setPointerCapture(e.pointerId); });
      v.addEventListener('pointermove', e => { if (!L.drag) return; L.az -= (e.clientX - sx) * .008; L.el = clamp(L.el + (e.clientY - sy) * .004, .04, .8); sx = e.clientX; sy = e.clientY; L.idle = 0; if (REDUCED) L.draw(); });
      const up = () => { L.drag = false; L.idle = 0; }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
      $('#zin').addEventListener('click', () => { L.zoom = clamp(L.zoom * .82, .5, 1.4); if (REDUCED) L.draw(); });
      $('#zout').addEventListener('click', () => { L.zoom = clamp(L.zoom * 1.2, .5, 1.4); if (REDUCED) L.draw(); });
      $$('.mood button').forEach(b => b.addEventListener('click', () => { st.mood = b.dataset.m; $$('.mood button').forEach(x => x.setAttribute('aria-pressed', x === b)); L.setMood(st.mood); }));
    } else { $('#pload').textContent = 'Your browser cannot show the 3D view.'; }
  }
  $('#woodChips').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; st.wood = b.dataset.w; $$('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#woodName').textContent = WOODS[st.wood].name; $('#pprice').textContent = inr(priceFor(p, st.wood)); rebuild(); });
  const fc = $('#fabChips'); if (fc) fc.addEventListener('click', e => { const b = e.target.closest('[data-fb]'); if (!b) return; st.fab = b.dataset.fb; $$('[data-fb]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#fabName').textContent = FABN[st.fab]; rebuild(); });
  $('#addBag').addEventListener('click', () => { bag.push({ id: p.id, wood: st.wood, fab: st.fab }); saveBag(); renderBag(); toast(p.name + ' added to your bag'); });
  hydrate(main); reveal(main); tilt(main); magnetic();
  addEventListener('hashchange', () => location.reload());
};

PAGES.atelier = main => {
  $('#makers').innerHTML = Object.entries(MAKERS).map(([k, m]) => `<div class="maker rv"><div class="mono-ring">${m.ini}<svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="30"/></svg></div><div><p class="role">${m.role} · ${m.yrs} years</p><h3>${m.name}</h3><p>${m.bio}</p><p class="tools">${m.tools}</p><p class="note" style="margin-top:6px">${PRODUCTS.filter(p => p.maker === k).length ? PRODUCTS.filter(p => p.maker === k).length + ' pieces in the shop' : 'Finishes every piece in the shop'}</p></div></div>`).join('');
  $$('.maker', main).forEach(el => { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { $('.mono-ring', el).classList.add('in'); io.disconnect(); } }, { threshold: .4 }); io.observe(el); });
  $('#bigwood').innerHTML = Object.entries(WOODS).map(([k, w]) => `<a href="all.html#${k}"><i style="background-image:url(${woodPanelURL(k)})"></i><div><h3>${w.name}</h3><p>${w.note}</p></div></a>`).join('');
};

PAGES.commission = main => {
  const roomSel = $('#cRoom'), woodSel = $('#cWood');
  roomSel.innerHTML = Object.values(ROOMS).map(r => `<option>${r.name}</option>`).join('');
  woodSel.innerHTML = Object.values(WOODS).map(w => `<option>${w.name}</option>`).join('') + '<option>Not sure yet</option>';
  if (location.hash === '#from-bag' && bag.length) {
    $('#cNotes').value = 'Quote for:\n' + bag.map(it => `- ${byId[it.id].name}, ${WOODS[it.wood].name}${byId[it.id].fab !== 'none' ? ', ' + FABN[it.fab] : ''}`).join('\n');
    $('#cPiece').value = 'Pieces from my bag';
  }
  $('#commForm').addEventListener('submit', e => {
    e.preventDefault(); const name = $('#cName').value.trim(), piece = $('#cPiece').value.trim();
    $('#formErr').hidden = !!(name && piece); if (!name || !piece) return;
    $('#briefText').textContent = `MIRA FURNITURE · COMMISSION BRIEF\n\nName     ${name}\nRoom     ${roomSel.value}\nPiece    ${piece}\nTimber   ${woodSel.value}\nSize     ${$('#cSize').value.trim() || 'to be measured'}\nBudget   ${$('#cBudget').value}\nNotes    ${$('#cNotes').value.trim() || '—'}`;
    $('#briefOut').hidden = false; $('#briefOut').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  });
  $('#copyBrief').addEventListener('click', () => {
    const t = $('#briefText').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Brief copied')).catch(() => { const r = document.createRange(); r.selectNodeContents($('#briefText')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Selected. Press Ctrl+C to copy'); });
  });
};

/* =====================================================================
   BOOT
   ===================================================================== */
function boot() {
  const main = $('[data-page]'); if (!main) return;
  const page = main.dataset.page;
  chrome(page);
  if (PAGES[page]) PAGES[page](main);
  $$('.split', main).forEach(el => { if (!el.querySelector('.w')) splitWords(el); });
  hydrate(); reveal(); scrub(); counters(); parallax(); tilt(); magnetic(); progressLine();
  $('#bagItems') && renderBag();
}
if (!T) console.warn('three.js did not load');
window.Mira = { PRODUCTS, ROOMS, WOODS };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
