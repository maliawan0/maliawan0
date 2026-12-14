// Deep night. Four cards, one per body of work. Each carries a small looping
// scene that acts out what the work does, and each is the clickable header of
// a collapsed section in the README.

import {
  P, SANS, EASE_OUT, EASE_SINE, REDUCED, TWINKLE_CSS, n, rng, rad, stars, spinSolid, icosahedron,
} from './lib.mjs';

// A card has two layouts and picks one from its own width, because a README
// cannot: the same <img> is about 790 px wide on a desktop and 270 px on a
// phone, and one drawing scaled to both leaves the phone with 4 px text.
//
// So the root <svg> has no viewBox and no size of its own. The README gives the
// image a percentage width only, and an image with no proportions is 150 px
// tall in every browser, so the card is always (some width) x 150. A media
// query inside shows the layout that fits: scene beside the text, or above it.
// Two things that do not work: a height attribute (GitHub turns it into
// max-height with height:auto) and a pixel size on the root (Chrome then
// stretches the drawing like a photo).
const W = 1280; // wide layout, in drawing units; 244 high is 150 px at 787 px wide
const H = 244;
const NW = 272; // narrow layout, in CSS pixels: a card on a 375 px phone
const NH = 150;
const NARROW_BELOW = 560; // card width in px where the layouts swap

/**
 * box: the scene's bounds [x, y, w, h] inside its 360 x 240 drawing, used to
 * centre it in the narrow layout. lines: the description, split in two for the
 * narrow layout. narrowTitle: the title split into lines, when a phone needs it.
 */
function card({ name, title, narrowTitle = [title], lines, desc, seed, scene, box, css = '', defs = '' }) {
  const text = `font-family="${SANS}" fill="${P.moon}"`;

  const wide =
    `<svg class="wide" viewBox="0 0 ${W} ${H}" width="100%" height="100%">` +
    stars(rng(seed), 46, 360, 10, W - 14, H - 10, 0.3) +
    `<g transform="translate(0,${(H - 240) / 2})">${scene}</g>` +
    `<g ${text}><text x="384" y="114" font-size="40" font-weight="700">${title}</text>` +
    `<text x="384" y="158" font-size="23" opacity=".8">${lines.join(' ')}</text></g></svg>`;

  const top = 9;
  const extra = (narrowTitle.length - 1) * 18.5;
  const sceneH = NH - 74 - extra;
  const [bx, by, bw, bh] = box;
  const s = Math.min(sceneH / bh, (NW - 24) / bw);
  const titleY = top + sceneH + 21;
  const lineY = titleY + extra + 17.5;
  const narrow =
    `<svg class="narrow" viewBox="0 0 ${NW} ${NH}" width="100%" height="100%">` +
    `<g transform="scale(.6)">${stars(rng(seed + 1), 16, 12, 12, (NW - 8) / 0.6, (top + sceneH) / 0.6, 0.3)}</g>` +
    `<g transform="translate(${n(NW / 2 - (bx + bw / 2) * s, 2)},${n(top + (sceneH - bh * s) / 2 - by * s, 2)}) scale(${n(s, 4)})">${scene}</g>` +
    `<g ${text} text-anchor="middle">` +
    narrowTitle.map((l, i) => `<text x="${NW / 2}" y="${n(titleY + i * 18.5)}" font-size="15" font-weight="700">${l}</text>`).join('') +
    lines.map((l, i) => `<text x="${NW / 2}" y="${n(lineY + i * 14.5)}" font-size="11" opacity=".82">${l}</text>`).join('') +
    `</g></svg>`;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" role="img" aria-labelledby="t d">` +
    `<title id="t">${title}</title><desc id="d">${desc}</desc>` +
    `<defs><clipPath id="frame"><rect width="100%" height="100%" rx="14"/></clipPath>` +
    `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#070A24"/><stop offset="1" stop-color="#15184A"/></linearGradient>${defs}</defs>` +
    `<style>${REDUCED}${TWINKLE_CSS}${css}` +
    `.narrow{display:none}@media (max-width:${NARROW_BELOW - 1}px){.wide,.lbl{display:none}.narrow{display:inline}}</style>` +
    `<g clip-path="url(#frame)"><rect width="100%" height="100%" fill="url(#bg)"/>${wide}${narrow}` +
    // Drawn 3 px wide on the edge and clipped by the frame, which leaves 1.5 px.
    `<rect width="100%" height="100%" rx="14" fill="none" stroke="${P.moon}" stroke-opacity=".16" stroke-width="3"/></g></svg>`;
  return { [`card-${name}.svg`]: svg };
}

// ---- 1. Diffusion: noise resolves into a sharp scan ----------------------

const SCAN_RAMP = ['#070A22', '#1A1F58', '#333C96', '#5563C8', '#7F95E6', '#A9CDF5', '#D5EEFC', '#FFF4DC'];
const shadeOf = (v) => SCAN_RAMP[Math.max(0, Math.min(7, Math.round(v * 7)))];
// An abstract axial slice, as ellipses painted in order:
// [cx, cy, rx, ry, intensity, rotation in degrees].
const SCAN_SHAPES = [
  [0, 0, 0.8, 0.94, 0.97], // skull
  [0, 0, 0.72, 0.86, 0.14],
  [0, 0, 0.68, 0.82, 0.62], // cortex
  [-0.33, 0.02, 0.26, 0.62, 0.42], // white matter, one lobe per hemisphere
  [0.33, 0.02, 0.26, 0.62, 0.42],
  [0, 0, 0.024, 0.8, 0.12], // the fissure between the hemispheres
  [-0.125, -0.05, 0.05, 0.24, 0.08, -17], // ventricles, a butterfly at the centre
  [0.125, -0.05, 0.05, 0.24, 0.08, 17],
  [0.37, -0.36, 0.075, 0.075, 0.95], // the small detail super-resolution has to recover
];
function scanValue(u, v) {
  let val = 0.02;
  for (const [cx, cy, rx, ry, i, ang = 0] of SCAN_SHAPES) {
    const cos = Math.cos(rad(ang));
    const sin = Math.sin(rad(ang));
    const x = (u - cx) * cos + (v - cy) * sin;
    const y = -(u - cx) * sin + (v - cy) * cos;
    if ((x / rx) ** 2 + (y / ry) ** 2 < 1) val = i;
  }
  return val;
}
/** Rasterise the slice at N x N, blend in noise, and merge runs into paths. */
function mosaic(N, size, noise, rand) {
  const cell = size / N;
  const byColour = {};
  for (let r = 0; r < N; r++) {
    let run = null;
    const flush = () => {
      if (!run) return;
      (byColour[run.c] ||= []).push(`M${n(run.x * cell)},${n(r * cell)}h${n(run.len * cell)}v${n(cell)}h${n(-run.len * cell)}z`);
      run = null;
    };
    for (let c = 0; c < N; c++) {
      let sum = 0;
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 3; b++)
          sum += scanValue(((c + (a + 0.5) / 3) / N) * 2 - 1, ((r + (b + 0.5) / 3) / N) * 2 - 1);
      const colour = shadeOf((1 - noise) * (sum / 9) + noise * rand());
      if (run && run.c === colour) run.len++;
      else {
        flush();
        run = { c: colour, x: c, len: 1 };
      }
    }
    flush();
  }
  return Object.entries(byColour).map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`).join('');
}

function diffusion() {
  const size = 176;
  const x0 = 92;
  const y0 = 18;
  const rand = rng(512);
  const half = size / 2;
  const crisp =
    `<rect width="${size}" height="${size}" fill="${shadeOf(0.02)}"/>` +
    SCAN_SHAPES.map(
      ([cx, cy, rx, ry, i, ang = 0]) =>
        `<ellipse cx="${n(half + cx * half)}" cy="${n(half + cy * half)}" rx="${n(rx * half)}" ry="${n(ry * half)}" fill="${shadeOf(i)}"` +
        (ang ? ` transform="rotate(${ang} ${n(half + cx * half)} ${n(half + cy * half)})"/>` : '/>'),
    ).join('');
  const label = (cls, text) =>
    `<text class="${cls}" x="${x0 + half}" y="${y0 + size + 30}" text-anchor="middle" font-family="${SANS}" font-size="19" font-weight="600" fill="${P.comet}">${text}</text>`;
  const b = 14; // corner bracket length
  const brackets = [[0, 0, 1, 1], [size, 0, -1, 1], [0, size, 1, -1], [size, size, -1, -1]]
    .map(([x, y, sx, sy]) => `M${x - 6 * sx},${y - 6 * sy + b * sy}v${-b * sy}h${b * sx}`)
    .join('');
  const scene =
    `<g transform="translate(${x0},${y0})">` +
    `<g clip-path="url(#scan)"><g>${mosaic(16, size, 1, rand)}</g><g class="boil">${mosaic(16, size, 1, rand)}</g>` +
    `<g class="f1">${mosaic(16, size, 0.5, rand)}</g><g class="f2">${mosaic(16, size, 0, rand)}</g>` +
    `<g class="f3">${mosaic(32, size, 0, rand)}</g><g class="f4">${crisp}</g>` +
    `<rect class="sweep" y="-3" width="${size}" height="3" fill="${P.comet}"/></g>` +
    `<path d="${brackets}" fill="none" stroke="${P.moon}" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/></g>` +
    // The caption is too small to read on a phone, so the narrow layout drops it.
    `<g class="lbl">${label('l0', 'pure noise')}${label('l1', 'denoising')}${label('l2', '512 × 512')}</g>`;
  const css =
    `.boil{animation:boil .32s step-end infinite}@keyframes boil{0%{opacity:1}50%{opacity:0}}` +
    `.f1{animation:f1 8s step-end infinite}@keyframes f1{0%{opacity:0}15%{opacity:1}94%{opacity:0}}` +
    `.f2{animation:f2 8s step-end infinite}@keyframes f2{0%{opacity:0}26%{opacity:1}94%{opacity:0}}` +
    `.f3{animation:f3 8s step-end infinite}@keyframes f3{0%{opacity:0}38%{opacity:1}94%{opacity:0}}` +
    `.f4{animation:f4 8s linear infinite}@keyframes f4{0%,50%{opacity:0}56%,94%{opacity:1}95%,100%{opacity:0}}` +
    `.sweep{opacity:0;animation:sweep 8s linear infinite}@keyframes sweep{0%,15%{transform:translateY(0);opacity:0}16%{opacity:.95}54%{transform:translateY(${size + 3}px);opacity:.95}56%,100%{transform:translateY(${size + 3}px);opacity:0}}` +
    `.l0{opacity:0;animation:l0 8s step-end infinite}@keyframes l0{0%{opacity:1}15%{opacity:0}94%{opacity:1}}` +
    `.l1{opacity:0;animation:l1 8s step-end infinite}@keyframes l1{0%{opacity:0}15%{opacity:1}50%{opacity:0}}` +
    `.l2{animation:l2 8s step-end infinite}@keyframes l2{0%{opacity:0}50%{opacity:1}94%{opacity:0}}`;
  return card({
    name: 'diffusion',
    title: 'Diffusion models for medical imaging',
    narrowTitle: ['Diffusion models', 'for medical imaging'],
    lines: ['A time-conditioned U-Net that rebuilds', 'sharp 512 × 512 scans from noise.'],
    desc: 'Animation: a square of random noise is denoised step by step until a sharp cross-section scan appears.',
    seed: 11,
    scene,
    box: [x0 - 8, y0 - 8, size + 16, size + 16],
    css,
    defs: `<clipPath id="scan"><rect width="${size}" height="${size}" rx="6"/></clipPath>`,
  });
}

// ---- 2. Products: booking three seats ------------------------------------

function products() {
  const wx = 52;
  const wy = 28;
  const ww = 250;
  const wh = 184;
  const cols = 8;
  const rows = 4;
  const sw = 18;
  const sh = 14;
  const gx = 6;
  const gy = 8;
  const sx0 = wx + (ww - (cols * sw + (cols - 1) * gx)) / 2;
  const sy0 = wy + 70;
  const rand = rng(8);
  const picks = [[3, 2], [4, 2], [5, 2]];
  const isPick = (c, r) => picks.some(([pc, pr]) => pc === c && pr === r);
  const seatAt = (c, r) => [sx0 + c * (sw + gx), sy0 + r * (sh + gy)];
  let seats = '';
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const [x, y] = seatAt(c, r);
      const taken = !isPick(c, r) && rand() < 0.26;
      seats += `<rect x="${n(x)}" y="${n(y)}" width="${sw}" height="${sh}" rx="4" fill="${taken ? '#6F6A9E' : '#272C6C'}"/>`;
    }
  const centre = ([c, r]) => {
    const [x, y] = seatAt(c, r);
    return [x + sw / 2, y + sh / 2];
  };
  const picked = picks
    .map((p, i) => {
      const [x, y] = seatAt(...p);
      return `<rect class="pk s${i}" x="${n(x)}" y="${n(y)}" width="${sw}" height="${sh}" rx="4" fill="${P.rose}"/>`;
    })
    .join('');
  const booked = picks
    .map((p) => {
      const [x, y] = seatAt(...p);
      return `<rect x="${n(x)}" y="${n(y)}" width="${sw}" height="${sh}" rx="4" fill="${P.lamp}"/>`;
    })
    .join('');
  const btn = [wx + ww / 2, wy + wh - 22];
  const stops = [...picks.map(centre), btn];
  const at = ([x, y]) => `transform:translate(${n(x)}px,${n(y)}px)`;
  const times = [12, 24, 36]; // percent of the loop when each seat is picked
  const scene =
    `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="12" fill="#0C1034" stroke="${P.moon}" stroke-opacity=".5" stroke-width="1.5"/>` +
    `<path d="M${wx},${wy + 26}h${ww}" stroke="${P.moon}" stroke-opacity=".28" stroke-width="1.5"/>` +
    [0, 1, 2].map((i) => `<circle cx="${wx + 16 + i * 13}" cy="${wy + 13}" r="3.6" fill="${[P.rose, P.lamp, '#63E0CF'][i]}" opacity=".85"/>`).join('') +
    `<path d="M${sx0 + 6},${wy + 54}Q${wx + ww / 2},${wy + 38} ${sx0 + cols * sw + (cols - 1) * gx - 6},${wy + 54}" fill="none" stroke="${P.comet}" stroke-opacity=".75" stroke-width="2.5" stroke-linecap="round"/>` +
    seats + picked + `<g class="bk">${booked}</g>` +
    `<circle class="rp" cx="${btn[0]}" cy="${btn[1]}" r="20" fill="none" stroke="${P.rose}" stroke-width="2"/>` +
    `<g class="bt"><rect x="${btn[0] - 38}" y="${btn[1] - 11}" width="76" height="22" rx="11" fill="${P.rose}"/>` +
    `<text x="${btn[0]}" y="${btn[1] + 5}" text-anchor="middle" font-family="${SANS}" font-size="13.5" font-weight="700" fill="#fff">Book</text></g>` +
    `<g class="ts"><rect x="${wx + ww - 84}" y="${wy + 34}" width="74" height="20" rx="10" fill="#63E0CF"/>` +
    `<text x="${wx + ww - 47}" y="${wy + 48.5}" text-anchor="middle" font-family="${SANS}" font-size="12.5" font-weight="700" fill="#07262A">Booked</text></g>` +
    `<path class="cur" d="M0,0L0,17L4.6,12.8L8,20L11,18.6L7.7,11.6L13.5,11.4Z" fill="#fff" stroke="${P.ink}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const css =
    `.pk{opacity:0;transform-box:fill-box;transform-origin:center}` +
    times
      .map(
        (t, i) =>
          `.s${i}{animation:s${i} 8s step-end infinite,p${i} 8s ${EASE_OUT} infinite}` +
          `@keyframes s${i}{0%{opacity:0}${t}%{opacity:1}62%{opacity:0}}` +
          `@keyframes p${i}{0%,${t}%{transform:scale(.5)}${t + 4}%,100%{transform:scale(1)}}`,
      )
      .join('') +
    `.bk{animation:bk 8s step-end infinite}@keyframes bk{0%{opacity:0}62%{opacity:1}93%{opacity:0}}` +
    `.bt{transform-box:fill-box;transform-origin:center;animation:bt 8s ${EASE_OUT} infinite}@keyframes bt{0%,56%{transform:scale(1)}58%{transform:scale(.9)}63%,100%{transform:scale(1)}}` +
    `.rp{opacity:0;transform-box:fill-box;transform-origin:center;animation:rp 8s ease-out infinite}@keyframes rp{0%,57%{opacity:0;transform:scale(.4)}58%{opacity:.9}68%,100%{opacity:0;transform:scale(2.1)}}` +
    `.ts{animation:ts 8s ${EASE_OUT} infinite}@keyframes ts{0%,62%{opacity:0;transform:translateY(-10px)}67%,90%{opacity:1;transform:translateY(0)}93%,100%{opacity:0;transform:translateY(0)}}` +
    `.cur{${at([btn[0] + 62, btn[1] + 4])};animation:cur 8s ${EASE_SINE} infinite}` +
    `@keyframes cur{0%{${at([btn[0] + 62, btn[1] + 4])}}` +
    stops.slice(0, 3).map((s, i) => `${times[i] - 1}%,${times[i] + 3}%{${at(s)}}`).join('') +
    `55%,62%{${at(stops[3])}}76%,100%{${at([btn[0] + 62, btn[1] + 4])}}}`;
  return card({
    name: 'products',
    title: 'Products built end to end',
    lines: ['Booking systems, APIs and research tools,', 'from schema to shipped UI.'],
    desc: 'Animation: a cursor picks three seats on a cinema seat map, presses Book, and the seats are confirmed.',
    seed: 23,
    scene,
    box: [wx - 2, wy - 2, ww + 4, wh + 12],
    css,
  });
}

// ---- 3. Production AI: queue, model, gate ---------------------------------

function production() {
  const y = 166; // belt
  const stations = [92, 186, 280];
  const x0 = 22;
  const travel = 326;
  const loop = 6;
  const arrive = (x) => (((x - x0) / travel) * loop) % 2; // tokens are 2 s apart
  const crystal = spinSolid({
    faces: icosahedron(), arc: 72, cx: stations[1], cy: 86, R: 27, frames: 12, dur: 4.5, tilt: 20, roll: 12, D: 7,
    light: [-0.6, 0.5, 0.65],
    ramp: ['#3B2F8F', '#5A48C0', '#7E68E0', '#A692F5', '#D0C4FF', '#F4F0FF'],
  });
  const token = (i) =>
    `<g class="tk" style="animation-delay:${-2 * i}s;transform:translateX(${[104, 208, 292][i]}px)">` +
    `<rect x="${x0 - 11}" y="${y - 30}" width="22" height="22" rx="6" fill="#0C1034" stroke="${P.moon}" stroke-width="2"/>` +
    `<rect class="tv" style="animation-delay:${-2 * i}s" x="${x0 - 11}" y="${y - 30}" width="22" height="22" rx="6" fill="#9C7BFF"/>` +
    `<g class="tm" style="animation-delay:${-2 * i}s"><rect x="${x0 - 11}" y="${y - 30}" width="22" height="22" rx="6" fill="#63E0CF"/>` +
    `<path d="M${x0 - 5.5},${y - 19}l4,4l7.5,-8" fill="none" stroke="#07262A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  const scene =
    `<path class="belt" d="M12,${y}H346" stroke="${P.moon}" stroke-opacity=".45" stroke-width="2.5" stroke-dasharray="10 8" stroke-linecap="round"/>` +
    stations.map((x) => `<path d="M${x},122V${y - 34}" stroke="${P.moon}" stroke-opacity=".3" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/>`).join('') +
    // queue: a stack of waiting jobs
    `<g fill="none" stroke="${P.moon}" stroke-width="2.2" stroke-linejoin="round">` +
    [0, 1, 2].map((i) => `<rect class="qj" style="animation-delay:${n(-0.25 * i, 2)}s" x="${stations[0] - 19}" y="${66 + i * 13}" width="38" height="9" rx="3"/>`).join('') +
    `</g>` +
    // model: a spinning crystal that flares as each job passes
    `<circle class="mh" style="animation-delay:${n(arrive(stations[1]) - 0.16, 2)}s" cx="${stations[1]}" cy="86" r="38" fill="url(#mg)"/>` +
    crystal +
    // gate: every job has to pass the check
    `<g class="gt" style="animation-delay:${n(arrive(stations[2]) - 0.12, 2)}s"><path d="M${stations[2]},58l22,8v17c0,14 -9,24 -22,29c-13,-5 -22,-15 -22,-29v-17z" fill="#0C1034" stroke="#63E0CF" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path class="ck" style="animation-delay:${n(arrive(stations[2]) - 0.12, 2)}s" pathLength="1" d="M${stations[2] - 10},86l7,7l13,-15" fill="none" stroke="#63E0CF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>` +
    [0, 1, 2].map(token).join('');
  const css =
    `.belt{animation:belt 1s linear infinite}@keyframes belt{to{stroke-dashoffset:-18}}` +
    `.tk{animation:tk ${loop}s linear infinite}@keyframes tk{0%{transform:translateX(0);opacity:0}6%{opacity:1}94%{opacity:1}100%{transform:translateX(${travel}px);opacity:0}}` +
    `.tv{animation:tv ${loop}s step-end infinite}@keyframes tv{0%{opacity:0}${n(((stations[1] - x0) / travel) * 100)}%{opacity:1}}` +
    `.tm{animation:tm ${loop}s step-end infinite}@keyframes tm{0%{opacity:0}${n(((stations[2] - x0) / travel) * 100)}%{opacity:1}}` +
    `.qj{animation:qj 2s ${EASE_SINE} infinite}@keyframes qj{50%{transform:translateY(-3px)}}` +
    `.mh{opacity:.35;transform-box:fill-box;transform-origin:center;animation:mh 2s ease-out infinite}@keyframes mh{0%,100%{opacity:.35;transform:scale(.8)}8%{opacity:1;transform:scale(1.25)}40%{opacity:.35;transform:scale(.8)}}` +
    `.gt{transform-box:fill-box;transform-origin:center;animation:gt 2s ${EASE_OUT} infinite}@keyframes gt{0%,100%{transform:scale(1)}7%{transform:scale(1.12)}30%{transform:scale(1)}}` +
    `.ck{stroke-dasharray:1;animation:ck 2s ${EASE_OUT} infinite}@keyframes ck{0%{stroke-dashoffset:1}22%,100%{stroke-dashoffset:0}}`;
  return card({
    name: 'production',
    title: 'AI systems in production',
    lines: ['Multi-tenant AI platforms, an LLM gateway', 'and pricing pipelines on AWS.'],
    desc: 'Animation: jobs leave a queue on a conveyor, pass under a spinning gem that labels them, then through a shield that checks each one.',
    seed: 37,
    scene,
    box: [10, 44, 338, 130],
    css,
    defs: `<radialGradient id="mg"><stop offset="0" stop-color="#9C7BFF" stop-opacity=".7"/><stop offset="1" stop-color="#9C7BFF" stop-opacity="0"/></radialGradient>`,
  });
}

// ---- 4. Search: A* finds its way round two walls --------------------------

function search() {
  const map = [
    '....#.......',
    '....#...#...',
    '.S..#...#...',
    '....#...#.G.',
    '........#...',
    '..###...#...',
    '............',
  ];
  const rows = map.length;
  const cols = map[0].length;
  const pitch = 24;
  const cell = 21;
  const ox = 40;
  const oy = 36;
  let start;
  let goal;
  map.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      if (ch === 'S') start = [c, r];
      if (ch === 'G') goal = [c, r];
    }),
  );
  // A real A* run (4-neighbour, Manhattan heuristic); the animation replays it.
  const key = ([c, r]) => r * cols + c;
  const hCost = ([c, r]) => Math.abs(c - goal[0]) + Math.abs(r - goal[1]);
  const open = [{ p: start, g: 0, f: hCost(start) }];
  const best = new Map([[key(start), 0]]);
  const from = new Map();
  const closed = new Set();
  const order = [];
  while (open.length) {
    open.sort((a, b) => a.f - b.f || b.g - a.g);
    const cur = open.shift();
    if (closed.has(key(cur.p))) continue;
    closed.add(key(cur.p));
    order.push(cur.p);
    if (key(cur.p) === key(goal)) break;
    for (const [dc, dr] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const q = [cur.p[0] + dc, cur.p[1] + dr];
      if (q[0] < 0 || q[1] < 0 || q[0] >= cols || q[1] >= rows || map[q[1]][q[0]] === '#') continue;
      const g = cur.g + 1;
      if (g >= (best.get(key(q)) ?? Infinity)) continue;
      best.set(key(q), g);
      from.set(key(q), cur.p);
      open.push({ p: q, g, f: g + hCost(q) });
    }
  }
  const path = [];
  for (let p = goal; p; p = from.get(key(p))) path.unshift(p);
  if (key(path[0]) !== key(start)) throw new Error('A* found no path');

  const rect = ([c, r], extra) =>
    `<rect x="${ox + c * pitch}" y="${oy + r * pitch}" width="${cell}" height="${cell}" rx="4" ${extra}/>`;
  let grid = '';
  map.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      grid += rect([c, r], ch === '#' ? `fill="#04061A" stroke="${P.moon}" stroke-opacity=".22"` : 'fill="#1B2058"');
    }),
  );
  const step = 0.045;
  const explored = order
    .filter((p) => key(p) !== key(start) && key(p) !== key(goal))
    .map((p, i) => rect(p, `class="ex" style="animation-delay:${n(0.3 + i * step, 2)}s" fill="#5E7FD8"`))
    .join('');
  const pathStart = 0.5 + order.length * step;
  const route = path
    .slice(1, -1)
    .map((p, i) => rect(p, `class="pa" style="animation-delay:${n(pathStart + i * 0.07, 2)}s" fill="${P.moon}"`))
    .join('');
  const centre = ([c, r]) => [ox + c * pitch + cell / 2, oy + r * pitch + cell / 2];
  const [gx, gy] = centre(goal);
  const scene =
    grid + explored + route +
    rect(start, `fill="${P.rose}"`) + rect(goal, `fill="${P.lamp}"`) +
    `<circle class="gr" cx="${gx}" cy="${gy}" r="15" fill="none" stroke="${P.lamp}" stroke-width="2"/>`;
  const css =
    `.ex,.pa{transform-box:fill-box;transform-origin:center}` +
    `.ex{animation:ex 8s ${EASE_OUT} infinite backwards}@keyframes ex{0%{opacity:0;transform:scale(.3)}3%{opacity:1;transform:scale(1)}58%{opacity:1}64%,100%{opacity:0}}` +
    `.pa{animation:pa 8s ${EASE_OUT} infinite backwards}@keyframes pa{0%{opacity:0;transform:scale(.3)}3%{opacity:1;transform:scale(1)}38%{opacity:1}44%,100%{opacity:0}}` +
    `.gr{transform-box:fill-box;transform-origin:center;animation:gr 2s ease-out infinite}@keyframes gr{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.5);opacity:0}}`;
  return card({
    name: 'search',
    title: 'Search, data mining and ML',
    lines: ['A* pathfinding, alpha-beta pruning,', 'classifiers and clustering on real data.'],
    desc: `Animation: an A* search explores a grid of ${rows} by ${cols} cells and draws the shortest route around two walls.`,
    seed: 41,
    scene,
    box: [ox - 4, oy - 4, cols * pitch + 5, rows * pitch + 5],
    css,
  });
}

export const cards = () => ({ ...diffusion(), ...products(), ...production(), ...search() });
