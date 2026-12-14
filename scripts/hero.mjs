// Dusk. A low-poly moon turns over a city while the name lands like an
// opening title. The moon is real 3D: an icosphere rotated, lit and projected
// here, then written out as keyframes the browser only has to interpolate.

import {
  P, SANS, JP, EASE_OUT, EASE_SINE, REDUCED, TWINKLE_CSS,
  n, rng, add, sub, mul, dot, cross, norm, rad, rotX, rotY, rotZ, project,
  stars, comet, cometGradient, layoutWord, shiftPath, svgOpen, spinSolid, icosahedron, subdivide,
} from './lib.mjs';

export const lowPolyMoon = ({ cx, cy, R }) =>
  spinSolid({
    faces: subdivide(icosahedron()),
    arc: 72, // five-fold symmetry: 72 degrees brings the solid back onto itself
    cx, cy, R, frames: 18, dur: 16, tilt: 24, roll: -16,
    light: [-0.7, -0.38, 0.6], // the sun has just set, low on the left
    ramp: ['#6A57B0', '#8B6CC0', '#C389B9', '#F1B4A9', '#FFD9B5', '#FFF4DC'],
  });

export function skyline(rand, { x0, x1, base, tops, minW, maxW }) {
  const blocks = [];
  let x = x0;
  while (x < x1) {
    const w = minW + rand() * (maxW - minW);
    const [a, b] = tops(x + w / 2);
    blocks.push({ x, w, top: a + rand() * (b - a) });
    x += w;
  }
  let d = `M${n(x0)},${base}`;
  for (const b of blocks) {
    d += `L${n(b.x)},${n(b.top)}`;
    const r = rand();
    if (r < 0.28 && b.w > 36) {
      // stair head or water tank
      const fx = b.x + 6 + rand() * (b.w - 28);
      const fw = 10 + rand() * 8;
      const fh = 6 + rand() * 8;
      d += `L${n(fx)},${n(b.top)}L${n(fx)},${n(b.top - fh)}L${n(fx + fw)},${n(b.top - fh)}L${n(fx + fw)},${n(b.top)}`;
    } else if (r < 0.44) {
      // antenna
      const fx = b.x + b.w * (0.3 + rand() * 0.4);
      const fh = 14 + rand() * 16;
      d += `L${n(fx)},${n(b.top)}L${n(fx)},${n(b.top - fh)}L${n(fx + 1.6)},${n(b.top - fh)}L${n(fx + 1.6)},${n(b.top)}`;
    }
    d += `L${n(b.x + b.w)},${n(b.top)}`;
  }
  return { d: `${d}L${n(x)},${base}Z`, blocks };
}

function windows(rand, blocks, base, lit) {
  let out = '';
  for (const b of blocks) {
    for (let y = b.top + 10; y < base - 8; y += 13) {
      for (let x = b.x + 6; x < b.x + b.w - 9; x += 11) {
        if (rand() > lit) continue;
        const r = rand();
        const col = r < 0.78 ? P.lamp : r < 0.9 ? P.comet : P.sakura;
        const fl = rand() < 0.14 ? ` class="fl" style="animation-delay:-${n(rand() * 9)}s"` : '';
        out += `<rect x="${n(x)}" y="${n(y)}" width="5" height="7" fill="${col}" opacity="${n(0.5 + rand() * 0.45, 2)}"${fl}/>`;
      }
    }
  }
  return out;
}

export function hero() {
  const W = 1280;
  const H = 600;
  const rand = rng(1847);
  const moon = { cx: 985, cy: 215, R: 150 };

  // --- title ---
  const S = 1.05;
  const SLANT = -8;
  const lines = [
    { word: layoutWord('M ALI'), x: 87, y: 138 },
    { word: layoutWord('AWAN'), x: 87, y: 265 },
  ];
  const tf = (l, ox = 0, oy = 0) => `translate(${l.x + ox},${l.y + oy}) scale(${S}) skewX(${SLANT})`;
  const whole = (l) => l.word.letters.map((g) => shiftPath(g.d, g.x)).join('');
  let k = 0;
  const letters = lines
    .map(
      (l) =>
        `<g transform="${tf(l)}">` +
        l.word.letters
          .map(
            (g) =>
              `<g transform="translate(${g.x},0)"><path class="ch" style="animation-delay:${n(1.15 + 0.045 * k++, 3)}s" d="${g.d}"/></g>`,
          )
          .join('') +
        `</g>`,
    )
    .join('');
  const shadow = lines.map((l) => `<path transform="${tf(l, 7, 7)}" d="${whole(l)}"/>`).join('');
  const clip = lines.map((l) => `<path transform="${tf(l)}" d="${whole(l)}"/>`).join('');

  // --- sky ---
  let sky = '';
  const starRand = rng(77);
  const raw = stars(starRand, 150, 16, 14, W - 16, 350);
  // keep the moon's disc clear of stars
  sky = raw.replace(/<circle cx="([\d.]+)" cy="([\d.]+)"[^>]*\/>/g, (m, x, y) =>
    Math.hypot(x - moon.cx, y - moon.cy) < moon.R + 8 ? '' : m,
  );

  const comets = [
    comet({ id: 'c1', x: 380, y: 46, angle: 21, travel: 470, len: 150, period: 17, delay: 0.7, share: 5 }),
    comet({ id: 'c2', x: 80, y: 120, angle: 14, travel: 380, len: 110, period: 13, delay: 6.2, share: 6 }),
    comet({ id: 'c3', x: 700, y: 30, angle: 28, travel: 300, len: 110, period: 19, delay: 10.5, share: 4 }),
  ];

  // --- city ---
  const far = skyline(rng(5), {
    x0: -10, x1: W + 10, base: H, minW: 26, maxW: 64,
    tops: (x) => (x < 730 ? [486, 524] : x < 900 ? [470, 510] : [436, 500]),
  });
  const near = skyline(rng(9), {
    x0: -10, x1: W + 10, base: H, minW: 38, maxW: 92,
    tops: (x) => (x < 700 ? [512, 556] : x < 1090 ? [508, 552] : [452, 520]),
  });
  const roof = { x0: 772, x1: 905, top: 470 }; // where the figure sits
  const nearBlocks = [...near.blocks, { x: roof.x0, w: roof.x1 - roof.x0, top: roof.top }];

  const css = [
    REDUCED,
    TWINKLE_CSS,
    ...comets.map((c) => c.css),
    `.rise{animation:rise 1.5s ${EASE_OUT} .15s backwards}@keyframes rise{from{transform:translateY(64px);opacity:0}}`,
    `.ch{fill:${P.moon};animation:slam .58s ${EASE_OUT} backwards}@keyframes slam{from{transform:translateX(96px) skewX(-22deg);opacity:0}}`,
    `.sh{fill:${P.rose};animation:fade .4s ease-out 1.72s backwards}@keyframes fade{from{opacity:0}}`,
    `.sp{opacity:0;animation:sp .5s ease-out 1.08s}@keyframes sp{0%{opacity:.85;transform:translateX(320px)}100%{opacity:0;transform:translateX(-120px)}}`,
    `.ul{transform-origin:72px 394px;animation:ul .6s ${EASE_OUT} 1.62s backwards}@keyframes ul{from{transform:scaleX(0)}}`,
    `.tg{animation:up .7s ${EASE_OUT} backwards}@keyframes up{from{transform:translateY(14px);opacity:0}}`,
    `.jr{transform-origin:1200px 78px;animation:jr 1.1s steps(12) 2.3s backwards}@keyframes jr{from{transform:scaleY(0)}}`,
    `.gl{animation:gl 9s ${EASE_SINE} 3.4s infinite}@keyframes gl{0%{transform:translateX(0)}11%,100%{transform:translateX(980px)}}`,
    `.cl1{animation:dr 64s ${EASE_SINE} infinite alternate}.cl2{animation:dr 47s ${EASE_SINE} -12s infinite alternate-reverse}@keyframes dr{from{transform:translateX(-34px)}to{transform:translateX(34px)}}`,
    `.fl{animation:fl 9s step-end infinite}@keyframes fl{0%{opacity:.9}46%{opacity:.12}52%{opacity:.9}80%{opacity:.15}84%{opacity:.9}}`,
    `.scr{animation:scr 3.4s ${EASE_SINE} infinite}@keyframes scr{50%{opacity:.5}}`,
    `.tail{animation:tail 2.1s steps(4) infinite alternate}@keyframes tail{from{transform:rotate(-16deg)}to{transform:rotate(12deg)}}`,
    `.hair{animation:hair 2.6s ${EASE_SINE} infinite alternate}@keyframes hair{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}`,
  ].join('');

  const defs =
    `<clipPath id="frame"><rect width="${W}" height="${H}" rx="26"/></clipPath>` +
    `<clipPath id="title">${clip}</clipPath>` +
    `<clipPath id="jclip"><rect class="jr" x="1200" y="78" width="54" height="370"/></clipPath>` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#0C1035"/><stop offset=".34" stop-color="#252068"/><stop offset=".62" stop-color="#4A3790"/>` +
    `<stop offset=".77" stop-color="#7F4C9C"/><stop offset=".87" stop-color="#D9689A"/><stop offset=".94" stop-color="${P.glow}"/>` +
    `<stop offset="1" stop-color="#FFCF99"/></linearGradient>` +
    `<radialGradient id="hz"><stop offset="0" stop-color="#FFB58A" stop-opacity=".75"/><stop offset="1" stop-color="#FFB58A" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="halo"><stop offset=".42" stop-color="${P.moon}" stop-opacity=".34"/><stop offset="1" stop-color="${P.moon}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cA"><stop offset="0" stop-color="#F08BB0" stop-opacity=".55"/><stop offset="1" stop-color="#F08BB0" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cB"><stop offset="0" stop-color="#FFB58A" stop-opacity=".5"/><stop offset="1" stop-color="#FFB58A" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="cC"><stop offset="0" stop-color="#8E78D8" stop-opacity=".5"/><stop offset="1" stop-color="#8E78D8" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="scrG"><stop offset="0" stop-color="${P.comet}" stop-opacity=".75"/><stop offset="1" stop-color="${P.comet}" stop-opacity="0"/></radialGradient>` +
    [...new Set(comets.map((c) => c.len))].map(cometGradient).join('');

  const clouds =
    `<g class="cl1"><ellipse cx="1010" cy="352" rx="300" ry="13" fill="url(#cA)"/><ellipse cx="560" cy="318" rx="250" ry="10" fill="url(#cC)"/>` +
    `<ellipse cx="180" cy="452" rx="260" ry="12" fill="url(#cB)"/></g>` +
    `<g class="cl2"><ellipse cx="860" cy="392" rx="340" ry="12" fill="url(#cB)"/><ellipse cx="1180" cy="300" rx="190" ry="9" fill="url(#cC)"/>` +
    `<ellipse cx="420" cy="486" rx="330" ry="12" fill="url(#cA)"/></g>`;

  const pole =
    `<g fill="${P.ink}" stroke="${P.ink}"><rect x="1165" y="416" width="6" height="190" stroke="none"/>` +
    `<rect x="1144" y="428" width="48" height="4" stroke="none"/><rect x="1150" y="445" width="36" height="4" stroke="none"/>` +
    `<path d="M1144,430Q1050,506 936,530M1150,447Q1066,516 950,544M1192,430Q1240,446 1292,426M1186,447Q1238,462 1292,444" fill="none" stroke-width="1.5"/></g>`;

  // seat point: the roof's right edge is 18 units to the right of it
  const figure =
    `<g transform="translate(887,${roof.top})" fill="${P.ink}">` +
    // cat
    `<g transform="translate(-44,0)"><path d="M-12,0Q-13,-16 -4,-17Q5,-16 5,0Z"/><circle cx="-1" cy="-21" r="6.2"/>` +
    `<path d="M-6.5,-24L-5.5,-32.5L-1,-26.5ZM0.5,-26.5L4.5,-32.5L5.5,-24Z"/>` +
    `<g transform="translate(-10,-3)"><path class="tail" d="M0,0Q-14,0 -12,-15" fill="none" stroke="${P.ink}" stroke-width="3.2" stroke-linecap="round"/></g></g>` +
    // glow of the laptop on the figure
    `<circle class="scr" cx="18" cy="-27" r="30" fill="url(#scrG)"/>` +
    // body
    `<path d="M-9,-2Q-13,-22 -8,-36Q-2,-41 5,-36Q10,-22 9,-2Z"/><circle cx="0" cy="-47" r="9.5"/>` +
    `<g transform="translate(0,-50)"><path class="hair" d="M-9,0L-16,-9L-8,-7L-7,-16L0,-8L6,-14L7,-5L10,0Z"/></g>` +
    `<path d="M-6,-11L22,-13Q27,-13 27,-8L27,-2L-6,-2Z"/><path d="M19,-6L27,-6L29,24Q29,28 33,28L38,28L38,31.5L21,31.5Z"/>` +
    `<path d="M3,-32Q10,-24 17,-15" fill="none" stroke="${P.ink}" stroke-width="5.5" stroke-linecap="round"/>` +
    // laptop
    `<path d="M9,-13.5L26,-14.5L33,-32" fill="none" stroke="${P.ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path class="scr" d="M25.2,-16L31.2,-30.6" fill="none" stroke="${P.comet}" stroke-width="1.7" stroke-linecap="round"/>` +
    `<path d="M6.2,-53.5A9.5,9.5 0 0 1 9,-43" fill="none" stroke="${P.comet}" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>` +
    `</g>`;

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<ellipse cx="250" cy="630" rx="780" ry="200" fill="url(#hz)"/>` +
    sky +
    comets.map((c) => c.svg).join('') +
    `<g class="rise"><circle cx="${moon.cx}" cy="${moon.cy}" r="${moon.R * 1.85}" fill="url(#halo)"/>` +
    `<circle cx="${moon.cx}" cy="${moon.cy}" r="${moon.R * 0.985}" fill="#F1B4A9"/>` +
    lowPolyMoon(moon) +
    `</g>` +
    clouds +
    `<path d="${far.d}" fill="#4B3688"/>` +
    windows(rng(21), far.blocks, H, 0.06).replace(/opacity="[\d.]+"/g, 'opacity=".35"') +
    `<path d="${near.d}" fill="#15123A"/><rect x="${roof.x0}" y="${roof.top}" width="${roof.x1 - roof.x0}" height="${H - roof.top}" fill="#15123A"/>` +
    `<path d="M786,${roof.top}v-13h4v-9h18v9h4v13Z" fill="#15123A"/>` +
    windows(rand, nearBlocks, H, 0.2) +
    pole +
    figure +
    // title block
    `<text x="74" y="104" font-family="${SANS}" font-size="20" fill="${P.moon}" opacity=".82" class="tg" style="animation-delay:.5s">` +
    `<tspan font-weight="700">18:47</tspan><tspan dx="12" font-family="${JP}">夕暮れ</tspan></text>` +
    `<g fill="${P.moon}"><rect class="sp" x="60" y="176" width="620" height="3"/><rect class="sp" x="140" y="252" width="520" height="2" style="animation-delay:1.14s"/>` +
    `<rect class="sp" x="40" y="330" width="660" height="3" style="animation-delay:1.2s"/></g>` +
    `<g class="sh">${shadow}</g>` +
    letters +
    `<g clip-path="url(#title)"><g transform="skewX(-20)"><rect class="gl" x="-110" y="120" width="86" height="290" fill="#fff" opacity=".6"/></g></g>` +
    `<rect class="ul" x="72" y="394" width="486" height="5" fill="${P.sakura}"/>` +
    `<g font-family="${SANS}" font-size="23" font-weight="500" fill="${P.moon}">` +
    `<text class="tg" style="animation-delay:1.95s" x="72" y="436">I build full-stack products, the cloud they run on,</text>` +
    `<text class="tg" style="animation-delay:2.05s" x="72" y="467">and models that sharpen medical scans.</text></g>` +
    `<g clip-path="url(#jclip)"><text x="1226" y="92" writing-mode="tb" style="writing-mode:vertical-rl" font-family="${JP}" font-size="20" font-weight="600" letter-spacing="7" fill="${P.moon}" opacity=".85">フルスタック・エンジニア</text></g>`;

  return (
    svgOpen(
      W,
      H,
      'M Ali Awan, full-stack developer',
      'An animated dusk scene: a low-poly moon rotates above a city skyline while a figure works on a laptop on a rooftop beside a cat. The title reads M Ali Awan. Tagline: I build full-stack products, the cloud they run on, and models that sharpen medical scans.',
    ) +
    `<defs>${defs}</defs><style>${css}</style><g clip-path="url(#frame)">${body}</g></svg>`
  );
}
