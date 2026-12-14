// Shared helpers for the profile artwork: palette, type, number formatting,
// seeded randomness, colour mixing, 3D maths and the hand-drawn wordmark.
// No dependencies: `node scripts/build.mjs` writes every SVG in assets/.

export const P = {
  night: '#10143A', // deep indigo sky
  deep: '#0A0D2A', // darkest night, card backgrounds
  dusk: '#3A2F7A', // violet haze
  violet: '#6B56C9',
  rose: '#E8628F', // horizon rose
  glow: '#FF9A76', // horizon peach
  sakura: '#FFB7CE',
  moon: '#FFF1D6', // cream: text and moonlight
  comet: '#BDEBFF', // ice blue: screens and comets
  ink: '#0B0D26', // foreground silhouettes
  lamp: '#FFD98A', // lit windows
};

export const SANS = "'Avenir Next','Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";
export const JP =
  "'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,'Noto Sans JP','Noto Sans CJK JP',sans-serif";

// Motion constants: one entrance curve, one ambient curve, three durations.
export const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
export const EASE_SINE = 'cubic-bezier(.37,0,.63,1)';

export const REDUCED = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';

/** Compact number: fixed decimals, trailing zeros and "-0" removed. */
export const n = (v, d = 1) => {
  let s = (+v).toFixed(d);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  return s === '-0' ? '0' : s;
};

/** mulberry32: deterministic so rebuilding gives identical files. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (c) =>
  '#' +
  c
    .map((v) =>
      Math.round(Math.max(0, Math.min(255, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export const mix = (a, b, t) => {
  const A = hex2rgb(a);
  const B = hex2rgb(b);
  return rgb2hex(A.map((v, i) => v + (B[i] - v) * t));
};

// ---- 3D ---------------------------------------------------------------
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const norm = (a) => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));
export const rad = (deg) => (deg * Math.PI) / 180;

export const rotX = (a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (v) => [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
};
export const rotY = (a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (v) => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
};
export const rotZ = (a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (v) => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
};

/** Perspective projection. Camera sits on +z at distance D, y is up. */
export const project = (v, { cx, cy, scale, D }) => {
  const k = D / (D - v[2]);
  return [cx + v[0] * scale * k, cy - v[1] * scale * k];
};

/** Icosahedron with a vertex on the y axis, so it has five-fold symmetry about y. */
export function icosahedron() {
  const top = [0, 1, 0];
  const bottom = [0, -1, 0];
  const h = 1 / Math.sqrt(5);
  const r = 2 / Math.sqrt(5);
  const ring = (y, offset) =>
    [0, 1, 2, 3, 4].map((k) => {
      const a = ((k + offset) * 2 * Math.PI) / 5;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    });
  const U = ring(h, 0);
  const L = ring(-h, 0.5);
  const faces = [];
  for (let k = 0; k < 5; k++) {
    const k2 = (k + 1) % 5;
    faces.push([top, U[k], U[k2]], [U[k], L[k], U[k2]], [U[k2], L[k], L[k2]], [bottom, L[k2], L[k]]);
  }
  return faces;
}

/** Split every triangle into four and push the new corners out to the sphere. */
export function subdivide(faces) {
  const mid = (a, b) => norm(add(a, b));
  return faces.flatMap(([a, b, c]) => {
    const ab = mid(a, b);
    const bc = mid(b, c);
    const ca = mid(c, a);
    return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]];
  });
}

/**
 * A convex solid, centred on the origin, turning about its y axis. It is
 * rotated, lit and projected here and written out as SMIL keyframes, so the
 * browser only interpolates. `arc` is the solid's rotational symmetry: looping
 * that much rotation reads as endless spin. Shading is cel-style: each face
 * snaps between the bands of `ramp`.
 */
export function spinSolid({
  faces, arc, cx, cy, R, frames = 18, dur = 16, tilt = 24, roll = 0, D = 6,
  light, ramp, cuts = [-0.45, -0.15, 0.12, 0.4, 0.68],
}) {
  const cam = [0, 0, D];
  const view = { cx, cy, scale: (R * Math.sqrt(D * D - 1)) / D, D };
  const L = norm(light);
  const band = (i) => cuts.filter((c) => i > c).length;
  const turn = (theta) => {
    const a = rotY(theta);
    const b = rotX(rad(tilt));
    const c = rotZ(rad(roll));
    return (v) => c(b(a(v)));
  };
  const common = `dur="${dur}s" repeatCount="indefinite"`;
  let out = '';
  for (const face of faces) {
    const pts = [];
    for (let f = 0; f <= frames; f++) {
      const M = turn(rad((arc * f) / frames));
      pts.push(face.map((v) => project(M(v), view)).map((p) => `${n(p[0])},${n(p[1])}`).join(' '));
    }
    // Colour and visibility are held for a whole step, so sample mid-step.
    const fills = [];
    const vis = [];
    for (let f = 0; f < frames; f++) {
      const w = face.map(turn(rad((arc * (f + 0.5)) / frames)));
      const c = mul(w.reduce(add), 1 / w.length);
      let nr = norm(cross(sub(w[1], w[0]), sub(w[2], w[0])));
      if (dot(nr, c) < 0) nr = mul(nr, -1);
      vis.push(dot(nr, sub(cam, c)) > 0);
      fills.push(ramp[band(dot(nr, L))]);
    }
    if (!vis.some(Boolean)) continue;
    let anim = `<animate attributeName="points" ${common} values="${pts.join(';')}"/>`;
    if (new Set(fills).size > 1)
      anim += `<animate attributeName="fill" calcMode="discrete" ${common} values="${fills.join(';')}"/>`;
    if (!vis.every(Boolean))
      anim += `<animate attributeName="opacity" calcMode="discrete" ${common} values="${vis.map((v) => (v ? 1 : 0)).join(';')}"/>`;
    out += `<polygon points="${pts[0]}" fill="${fills[0]}"${vis[0] ? '' : ' opacity="0"'}>${anim}</polygon>`;
  }
  return out;
}

// ---- Scenery ----------------------------------------------------------
export const TWINKLE_CSS = '.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{50%{opacity:.12}}';

export function stars(rand, count, x0, y0, x1, y1, twinkleShare = 0.35) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    const r = 0.5 + rand() * rand() * 1.5;
    const o = 0.3 + rand() * 0.65;
    const tw =
      rand() < twinkleShare
        ? ` class="tw" style="animation-delay:-${n(rand() * 6)}s;animation-duration:${n(2.6 + rand() * 3.6)}s"`
        : '';
    out += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r, 2)}" fill="#fff" opacity="${n(o, 2)}"${tw}/>`;
  }
  return out;
}

/** A comet that crosses once per cycle and stays hidden the rest of the time. */
export function comet({ id, x, y, angle, travel, len = 150, period = 13, delay = 0, share = 6 }) {
  // The outer group is already rotated to the heading, so travel is along x.
  const dx = travel;
  const dy = 0;
  const css =
    `.${id}{opacity:0;animation:${id} ${period}s linear ${delay}s infinite}` +
    `@keyframes ${id}{0%{transform:translate(0,0);opacity:0;animation-timing-function:cubic-bezier(.3,0,.6,1)}` +
    `${n(share * 0.2)}%{opacity:1}${n(share * 0.75)}%{opacity:1}` +
    `${share}%{transform:translate(${n(dx)}px,${n(dy)}px);opacity:0}` +
    `100%{transform:translate(${n(dx)}px,${n(dy)}px);opacity:0}}`;
  const svg =
    `<g transform="translate(${x},${y}) rotate(${angle})"><g class="${id}">` +
    `<line x1="${-len}" y1="0" x2="0" y2="0" stroke="url(#cometTail${len})" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle r="2.4" fill="#fff"/></g></g>`;
  return { css, svg, len };
}

export const cometGradient = (len) =>
  `<linearGradient id="cometTail${len}" gradientUnits="userSpaceOnUse" x1="${-len}" y1="0" x2="0" y2="0">` +
  `<stop offset="0" stop-color="${P.comet}" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient>`;

// ---- Wordmark ---------------------------------------------------------
// Six letters are enough to spell the name, so they are drawn by hand on a
// 100-unit cap height with a 24-unit stroke. No font file is involved, which
// means the title looks identical on every machine.
export const GLYPHS = {
  M: { w: 120, d: 'M0,100L0,0L28,0L60,52L92,0L120,0L120,100L96,100L96,38L60,90L24,38L24,100Z' },
  A: {
    w: 100,
    d: 'M0,100L36,0L64,0L100,100L74,100L65.4,76L34.6,76L26,100ZM41.1,58L58.9,58L50,33.3Z',
  },
  L: { w: 62, d: 'M0,0L24,0L24,76L62,76L62,100L0,100Z' },
  I: { w: 24, d: 'M0,0L24,0L24,100L0,100Z' },
  W: { w: 120, d: 'M0,0L0,100L28,100L60,48L92,100L120,100L120,0L96,0L96,62L60,10L24,62L24,0Z' },
  N: { w: 96, d: 'M0,100L0,0L26,0L72,62L72,0L96,0L96,100L70,100L24,38L24,100Z' },
};

export function layoutWord(text, gap = 14, space = 46) {
  const letters = [];
  let x = 0;
  for (const ch of text) {
    if (ch === ' ') {
      x += space - gap;
      continue;
    }
    const g = GLYPHS[ch];
    if (!g) throw new Error(`No glyph drawn for "${ch}"`);
    letters.push({ ch, x, w: g.w, d: g.d });
    x += g.w + gap;
  }
  return { letters, width: x - gap };
}

/** Shift an M/L/Z path (absolute x,y pairs) sideways and down. */
export const shiftPath = (d, dx, dy = 0) =>
  d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_, x, y) => `${n(+x + dx)},${n(+y + dy)}`);

export const svgOpen = (w, h, title, desc) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">` +
  `<title id="t">${title}</title><desc id="d">${desc}</desc>`;
