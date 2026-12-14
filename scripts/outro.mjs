// Dawn. The night ends where anime episodes do: a train crosses in front of
// the rising sun and the card reads "to be continued".

import { P, SANS, JP, EASE_SINE, REDUCED, TWINKLE_CSS, n, rng, stars, svgOpen } from './lib.mjs';
import { skyline } from './hero.mjs';

export function outro() {
  const W = 1280;
  const H = 480;
  const HZ = 332; // horizon
  const sun = { x: 900, y: 304, r: 66 };
  const INK = '#1B1748';

  const far = skyline(rng(552), {
    x0: -10, x1: W + 10, base: HZ + 1, minW: 22, maxW: 58,
    tops: () => [302, 324],
  });

  // viaduct
  const deckTop = 296;
  const deckBottom = 303;
  let piers = '';
  let ribs = '';
  let hangers = '';
  for (let x = -66; x < W + 20; x += 170) {
    piers += `<rect x="${x}" y="${deckBottom}" width="14" height="62"/>`;
    ribs += `M${x + 14},342Q${x + 92},294 ${x + 170},342`;
    for (const t of [0.2, 0.35, 0.5, 0.65, 0.8]) {
      const hx = x + 14 + t * 156;
      const hy = (1 - t) ** 2 * 342 + 2 * (1 - t) * t * 294 + t ** 2 * 342;
      hangers += `M${n(hx)},${deckBottom}V${n(hy)}`;
    }
  }
  let masts = '';
  for (let x = 30; x < W; x += 92) masts += `M${x},${deckTop}V262M${x},265h13`;

  // train: five cars, nose on the right
  const carW = 118;
  const carH = 21;
  const carY = deckTop - carH - 0.5;
  let train = '';
  for (let i = 0; i < 5; i++) {
    const x = i * (carW + 4);
    const nose = i === 4;
    train += nose
      ? `<path d="M${x},${carY}h${carW - 34}q24,2 34,${carH}h${-carW}z" fill="${INK}"/>`
      : `<rect x="${x}" y="${carY}" width="${carW}" height="${carH}" rx="3" fill="${INK}"/>`;
    for (let w = 0; w < (nose ? 7 : 9); w++)
      train += `<rect x="${x + 8 + w * 11.6}" y="${carY + 5}" width="7.5" height="6.5" rx="1" fill="${P.lamp}"/>`;
    train += `<path d="M${x + 4},${carY + 16}h${carW - (nose ? 18 : 8)}" stroke="${P.rose}" stroke-width="1.6"/>`;
  }
  train += `<path d="M${2 * (carW + 4) + 40},${carY}l8,-9l8,9M${2 * (carW + 4) + 42},${carY - 9.5}h12" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  const trainLen = 5 * (carW + 4);

  // shimmer on the water under the sun
  const rand = rng(552);
  let glints = '';
  for (let k = 0; k < 11; k++) {
    const w = 150 - k * 9 + rand() * 30;
    const gy = HZ + 14 + k * 12.5;
    glints += `<rect class="gl" style="animation-delay:${n(-rand() * 4)}s" x="${n(sun.x - w / 2 + (rand() - 0.5) * 26)}" y="${n(gy)}" width="${n(w)}" height="2.4" rx="1.2" fill="#FFF3D0" opacity="${n(0.75 - k * 0.045, 2)}"/>`;
  }
  let ripples = '';
  for (let k = 0; k < 26; k++) {
    const x = rand() * W;
    const y = HZ + 12 + rand() * 128;
    ripples += `<rect class="gl" style="animation-delay:${n(-rand() * 4)}s" x="${n(x)}" y="${n(y)}" width="${n(18 + rand() * 46)}" height="1.6" rx=".8" fill="#fff" opacity="${n(0.1 + rand() * 0.16, 2)}"/>`;
  }

  const bird = (x, y, s, d) =>
    `<g transform="translate(${x},${y}) scale(${s})"><g class="fly" style="animation-delay:${d}s"><g fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
    `<path class="w1" style="animation-delay:${d}s" d="M-8,-4Q-3,-6 0,0Q3,-6 8,-4"/><path class="w2" style="animation-delay:${d}s" d="M-8,2Q-3,-1 0,0Q3,-1 8,2"/></g></g></g>`;

  const css = [
    REDUCED,
    TWINKLE_CSS,
    `.sun{animation:sun 9s ${EASE_SINE} infinite alternate}@keyframes sun{from{transform:translateY(9px)}to{transform:translateY(-7px)}}`,
    `.ray{animation:ray 80s linear infinite}@keyframes ray{to{transform:rotate(360deg)}}`,
    `.gl{transform-box:fill-box;transform-origin:center;animation:gl 3.6s ${EASE_SINE} infinite}@keyframes gl{50%{transform:scaleX(.55);opacity:.08}}`,
    `.tr{transform:translateX(250px);animation:tr 16s linear 1.2s infinite}@keyframes tr{0%{transform:translateX(${-trainLen - 40}px)}46%,100%{transform:translateX(${W + 40}px)}}`,
    `.fly{animation:fly 34s linear infinite}@keyframes fly{from{transform:translate(0,0)}to{transform:translate(-1500px,-70px)}}`,
    `.w1{animation:w1 .56s step-end infinite}@keyframes w1{0%{opacity:1}50%{opacity:0}}`,
    `.w2{opacity:0;animation:w2 .56s step-end infinite}@keyframes w2{0%{opacity:0}50%{opacity:1}}`,
  ].join('');

  const defs =
    `<clipPath id="frame"><rect width="${W}" height="${H}" rx="26"/></clipPath>` +
    `<clipPath id="above"><rect width="${W}" height="${HZ}"/></clipPath>` +
    `<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${HZ}">` +
    `<stop offset="0" stop-color="#161953"/><stop offset=".45" stop-color="#393387"/><stop offset=".68" stop-color="#7B4E9E"/>` +
    `<stop offset=".82" stop-color="#E07A9C"/><stop offset=".92" stop-color="#FFB98C"/><stop offset="1" stop-color="#FFE3B0"/></linearGradient>` +
    `<linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="${HZ}" x2="0" y2="${H}">` +
    `<stop offset="0" stop-color="#F7A98F"/><stop offset=".3" stop-color="#A9649D"/><stop offset="1" stop-color="#2A2466"/></linearGradient>` +
    `<radialGradient id="sunG"><stop offset="0" stop-color="#FFFBEA"/><stop offset="1" stop-color="#FFD58A"/></radialGradient>` +
    `<radialGradient id="aura"><stop offset="0" stop-color="#FFE6B0" stop-opacity=".85"/><stop offset="1" stop-color="#FFE6B0" stop-opacity="0"/></radialGradient>`;

  const body =
    `<rect width="${W}" height="${HZ}" fill="url(#sky)"/>` +
    stars(rng(31), 46, 16, 12, W - 16, 170, 0.7) +
    `<ellipse cx="${sun.x}" cy="${HZ}" rx="560" ry="230" fill="url(#aura)"/>` +
    `<g clip-path="url(#above)"><g class="sun"><g transform="translate(${sun.x},${sun.y})">` +
    `<circle class="ray" r="${sun.r + 30}" fill="none" stroke="#FFF3D0" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 15" stroke-linecap="round"/>` +
    `<circle r="${sun.r}" fill="url(#sunG)"/></g></g></g>` +
    `<path d="${far.d}" fill="#5D3F8E"/>` +
    `<rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#sea)"/>` +
    glints + ripples +
    bird(1180, 150, 1, 0) + bird(1228, 172, 0.8, -0.2) + bird(1262, 140, 0.7, -0.35) + bird(1700, 110, 0.9, -0.1) +
    `<g class="tr">${train}</g>` +
    `<g fill="${INK}"><rect y="${deckTop}" width="${W}" height="${deckBottom - deckTop}"/>${piers}</g>` +
    `<path d="${ribs}" fill="none" stroke="${INK}" stroke-width="4.5"/>` +
    `<path d="${hangers}" fill="none" stroke="${INK}" stroke-width="1.6"/>` +
    `<path d="${masts}M0,265H${W}" fill="none" stroke="${INK}" stroke-width="1.4"/>` +
    `<text x="74" y="76" font-family="${SANS}" font-size="20" fill="${P.moon}" opacity=".85"><tspan font-weight="700">05:52</tspan><tspan dx="12" font-family="${JP}">夜明け</tspan></text>` +
    `<text x="70" y="176" font-family="${JP}" font-size="100" font-weight="800" fill="${P.moon}" letter-spacing="6">つづく</text>` +
    `<text x="76" y="220" font-family="${SANS}" font-size="25" font-weight="500" fill="${P.moon}" opacity=".92">To be continued</text>`;

  return (
    svgOpen(
      W,
      H,
      'To be continued',
      'An animated dawn scene: the sun rises over water behind a railway viaduct, a lit train crosses in front of it and birds fly past. The card reads tsuzuku, to be continued.',
    ) +
    `<defs>${defs}</defs><style>${css}</style><g clip-path="url(#frame)">${body}</g></svg>`
  );
}
