// Night. The stack as an exploded 3D model: five slabs turning about one
// axis, lit from the upper left, with a request pinging down through them.
// A square slab repeats every quarter turn, so the loop covers 90 degrees.
//
// The picture holds two layouts and shows the one that fits its own width,
// because a README cannot swap images by screen size (GitHub rewrites
// <picture> so the browser never chooses a source). Wide: the model on the
// left, a callout per layer on the right. Narrow: a smaller model with the
// callouts beside it in two short lines each, drawn for a phone.
//
// How the box gets its shape: the README sets width="100%" height="423", and
// GitHub turns that height into max-height. The root viewBox is the narrow
// layout (300 x 423), so on a phone the image is as tall as that layout, and
// on a desktop its height stops at 423 px, which is what the wide layout needs
// at the full 846 px column. There the root scale is 1, so the wide layout is
// placed in pixels about the centre and shrunk in steps by media queries.

import {
  P, SANS, JP, EASE_OUT, EASE_SINE, REDUCED, TWINKLE_CSS,
  n, rng, mix, dot, norm, rad, rotX, rotY, project, stars, comet, cometGradient, svgOpen,
} from './lib.mjs';

export const LAYERS = [
  {
    name: 'Interface', color: '#FF9A76',
    tech: 'React, Next.js, TypeScript, Tailwind CSS, React Native',
    narrow: ['React, Next.js, TypeScript,', 'Tailwind CSS, React Native'],
  },
  {
    name: 'API', color: '#F2709C',
    tech: 'FastAPI, Rails, Go, Node.js, WebSockets',
    narrow: ['FastAPI, Rails, Go,', 'Node.js, WebSockets'],
  },
  {
    name: 'Intelligence', color: '#9C7BFF',
    tech: 'PyTorch, diffusion models, RAG, LLM gateways, MCP',
    narrow: ['PyTorch, diffusion models,', 'RAG, LLM gateways, MCP'],
  },
  {
    name: 'Data and queues', color: '#5AA9FF',
    tech: 'PostgreSQL, Redis, MongoDB, Celery, SQS',
    narrow: ['PostgreSQL, Redis, MongoDB,', 'Celery, SQS'],
  },
  {
    name: 'Cloud', color: '#63E0CF',
    tech: 'AWS ECS Fargate, Terraform, Docker, GitHub Actions',
    narrow: ['AWS ECS Fargate, Terraform,', 'Docker, GitHub Actions'],
  },
];

const sq = (s) => [[-s, -s], [s, -s], [s, s], [-s, s]];
const dia = (s) => [[0, -s], [s, 0], [0, s], [-s, 0]];
// Line art on each top face. Every motif has four-fold symmetry so the
// quarter-turn loop stays seamless.
const DECOR = [
  [{ pts: sq(0.72), closed: true }, { pts: sq(0.36), closed: true }],
  [{ pts: [[-0.78, 0], [0.78, 0]] }, { pts: [[0, -0.78], [0, 0.78]] }, { pts: sq(0.26), closed: true }],
  [{ pts: dia(0.78), closed: true }, { pts: dia(0.42), closed: true }, { pts: sq(0.1), closed: true }],
  [
    { pts: [[-0.8, -0.3], [0.8, -0.3]] }, { pts: [[-0.8, 0.3], [0.8, 0.3]] },
    { pts: [[-0.3, -0.8], [-0.3, 0.8]] }, { pts: [[0.3, -0.8], [0.3, 0.8]] },
  ],
  [{ pts: sq(0.7), closed: true }, { pts: dia(0.7), closed: true }],
];

const W = 1280; // wide layout, in drawing units
const H = 640;
const NW = 300; // narrow layout and the root viewBox, in CSS pixels on a phone
const NH = 423; // also the height the README gives the image on a desktop
const FULL = 846; // the widest README column on github.com, in pixels
const NARROW_BELOW = 560; // image width in px where the layouts swap
const STEP = 22; // the wide layout shrinks this many px at a time

const HALF = 1.1;
const THICK = 0.24;
const ELEV = rad(28);
const FRAMES = 18;
const DUR = 13;
const light = norm([-0.55, 0.45, 0.7]);
const tilt = rotX(ELEV);
const turn = (theta) => {
  const a = rotY(theta);
  return (v) => tilt(a(v));
};
const thetas = Array.from({ length: FRAMES + 1 }, (_, f) => rad((90 * f) / FRAMES));
const common = `dur="${DUR}s" repeatCount="indefinite"`;
const pt = (p) => `${n(p[0])},${n(p[1])}`;

/** The five turning slabs for one view, and the screen y of each one's centre. */
function model(view, { spacing, stroke, bob }) {
  const poly = (face, fills) => {
    const frames = thetas.map((t) => face.map((v) => pt(project(turn(t)(v), view))).join(' '));
    let anim = `<animate attributeName="points" ${common} values="${frames.join(';')}"/>`;
    if (Array.isArray(fills)) anim += `<animate attributeName="fill" ${common} values="${fills.join(';')}"/>`;
    const fill = Array.isArray(fills) ? fills[0] : fills;
    return `<polygon points="${frames[0]}" fill="${fill}">${anim}</polygon>`;
  };

  let slabs = '';
  const ys = [];
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    const { color } = LAYERS[i];
    const yc = (2 - i) * spacing;
    const yT = yc + THICK / 2;
    const yB = yc - THICK / 2;
    const h = HALF;
    const dark = mix(color, P.deep, 0.66);
    const shade = (normal) =>
      thetas.map((t) => mix(dark, color, 0.1 + 0.9 * Math.max(0, dot(turn(t)(normal), light))));
    const top = [[-h, yT, -h], [h, yT, -h], [h, yT, h], [-h, yT, h]];
    const front = [[-h, yT, h], [h, yT, h], [h, yB, h], [-h, yB, h]];
    const left = [[-h, yT, -h], [-h, yT, h], [-h, yB, h], [-h, yB, -h]];

    const decorFrames = thetas.map((t) =>
      DECOR[i]
        .map(
          ({ pts, closed }) =>
            'M' +
            pts.map(([u, v]) => pt(project(turn(t)([u * h, yT, v * h]), view))).join('L') +
            (closed ? 'Z' : ''),
        )
        .join(''),
    );

    slabs +=
      `<g class="${bob}" style="animation-delay:${n(-0.55 * i, 2)}s">` +
      poly(left, shade([-1, 0, 0])) +
      poly(front, shade([0, 0, 1])) +
      poly(top, mix(color, '#ffffff', 0.2)) +
      `<path class="dec" style="animation-delay:${n(0.24 * i, 2)}s" d="${decorFrames[0]}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="${stroke}" stroke-linejoin="round">` +
      `<animate attributeName="d" ${common} values="${decorFrames.join(';')}"/></path></g>`;

    ys[i] = project(tilt([0, yc, 0]), view)[1];
  }
  return { slabs, ys };
}

function wideLayout(c1) {
  const view = { cx: 366, cy: 326, scale: 92, D: 30 };
  const { slabs, ys } = model(view, { spacing: 1.2, stroke: 2, bob: 'bob' });
  const x = view.cx + 196;
  let callouts = '';
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    const { name, tech, color } = LAYERS[i];
    const y = ys[i];
    callouts +=
      `<g class="co" style="animation-delay:${n(0.35 + 0.09 * i, 2)}s">` +
      `<circle class="pg" style="animation-delay:${n(0.24 * i, 2)}s" cx="${x}" cy="${n(y)}" r="5.5" fill="${color}"/>` +
      `<path d="M${x + 12},${n(y)}H${x + 56}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>` +
      `<text x="${x + 74}" y="${n(y + 9.5)}" font-size="30" font-weight="700" fill="${mix(color, '#ffffff', 0.28)}">${name}</text>` +
      `<text x="${x + 74}" y="${n(y + 39)}" font-size="21" fill="${P.moon}" opacity=".82">${tech}</text></g>`;
  }
  return (
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    `<ellipse cx="1040" cy="560" rx="520" ry="260" fill="url(#neb)"/><ellipse cx="240" cy="120" rx="380" ry="200" fill="url(#neb)" opacity=".6"/>` +
    stars(rng(2130), 120, 12, 12, W - 12, H - 20, 0.3) +
    c1.svg +
    `<ellipse class="gw" cx="${view.cx}" cy="590" rx="230" ry="34" fill="url(#under)"/>` +
    slabs +
    `<g font-family="${SANS}">${callouts}</g>` +
    `<text x="48" y="62" font-family="${SANS}" font-size="20" fill="${P.moon}" opacity=".82"><tspan font-weight="700">21:30</tspan><tspan dx="12" font-family="${JP}">夜</tspan></text>`
  );
}

function narrowLayout() {
  const pitch = 70; // px between layers
  const view = { cx: 58, cy: 222, scale: 30, D: 80 };
  const { slabs, ys } = model(view, { spacing: pitch / (view.scale * Math.cos(ELEV)), stroke: 1, bob: 'bobn' });
  const x = 116;
  let callouts = '';
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    const { name, narrow, color } = LAYERS[i];
    const y = ys[i];
    callouts +=
      `<g class="con" style="animation-delay:${n(0.35 + 0.09 * i, 2)}s">` +
      `<circle class="pg" style="animation-delay:${n(0.24 * i, 2)}s" cx="${x}" cy="${n(y)}" r="2.6" fill="${color}"/>` +
      `<path d="M${x + 6},${n(y)}H${x + 11}" stroke="${color}" stroke-width="1.2" stroke-linecap="round"/>` +
      `<text x="${x + 17}" y="${n(y - 6)}" font-size="14.5" font-weight="700" fill="${mix(color, '#ffffff', 0.28)}">${name}</text>` +
      narrow.map((l, k) => `<text x="${x + 17}" y="${n(y + 10 + k * 14)}" font-size="11" fill="${P.moon}" opacity=".84">${l}</text>`).join('') +
      `</g>`;
  }
  return (
    `<rect width="${NW}" height="${NH}" fill="url(#bg)"/>` +
    `<ellipse cx="236" cy="384" rx="170" ry="110" fill="url(#neb)"/><ellipse cx="52" cy="70" rx="130" ry="90" fill="url(#neb)" opacity=".6"/>` +
    `<g transform="scale(.6)">${stars(rng(2131), 60, 12, 12, (NW - 8) / 0.6, (NH - 12) / 0.6, 0.3)}</g>` +
    `<ellipse class="gw" cx="${view.cx}" cy="${n(ys[4] + 40)}" rx="48" ry="7" fill="url(#under)"/>` +
    slabs +
    `<g font-family="${SANS}">${callouts}</g>` +
    `<text x="16" y="30" font-family="${SANS}" font-size="11" fill="${P.moon}" opacity=".82"><tspan font-weight="700">21:30</tspan><tspan dx="6" font-family="${JP}">夜</tspan></text>`
  );
}

export function stack() {
  const c1 = comet({ id: 's1', x: 760, y: 40, angle: 18, travel: 420, len: 110, period: 15, delay: 2.5, share: 5 });

  // The wide layout, centred in the image and scaled to a given pixel width.
  const fit = (px) =>
    `transform:translate(${NW / 2}px,${NH / 2}px) scale(${n(px / W, 4)}) translate(${-W / 2}px,${-H / 2}px)`;
  let steps = `.wide{${fit(FULL)}}`;
  for (let px = FULL - STEP; px >= NARROW_BELOW; px -= STEP)
    steps += `@media (max-width:${n(px + STEP - 1.1)}px){.wide{${fit(px)}}}`;
  steps += `.narrow{display:none}@media (max-width:${NARROW_BELOW - 1.1}px){.wide{display:none}.narrow{display:inline}}`;

  const css = [
    REDUCED,
    TWINKLE_CSS,
    c1.css,
    `.bob{animation:bob 5.5s ${EASE_SINE} infinite}@keyframes bob{50%{transform:translateY(-7px)}}`,
    `.bobn{animation:bobn 5.5s ${EASE_SINE} infinite}@keyframes bobn{50%{transform:translateY(-3px)}}`,
    `.dec{animation:dp 5.2s ease-out infinite}@keyframes dp{0%,100%{stroke-opacity:.38}4%{stroke-opacity:1}24%{stroke-opacity:.38}}`,
    `.pg{transform-box:fill-box;transform-origin:center;animation:pg 5.2s ease-out infinite}@keyframes pg{0%,100%{transform:scale(1)}4%{transform:scale(1.9)}24%{transform:scale(1)}}`,
    `.co{animation:co .7s ${EASE_OUT} backwards}@keyframes co{from{transform:translateX(-22px);opacity:0}}`,
    `.con{animation:con .7s ${EASE_OUT} backwards}@keyframes con{from{transform:translateX(-10px);opacity:0}}`,
    `.gw{animation:gw 5.5s ${EASE_SINE} infinite}@keyframes gw{50%{opacity:.55}}`,
    steps,
  ].join('');

  const defs =
    `<clipPath id="frame"><rect width="${W}" height="${H}" rx="26"/></clipPath>` +
    `<clipPath id="frameN"><rect width="${NW}" height="${NH}" rx="14"/></clipPath>` +
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090C2B"/><stop offset=".6" stop-color="#141848"/><stop offset="1" stop-color="#241E5C"/></linearGradient>` +
    `<radialGradient id="neb"><stop offset="0" stop-color="${P.violet}" stop-opacity=".34"/><stop offset="1" stop-color="${P.violet}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="under"><stop offset="0" stop-color="${P.comet}" stop-opacity=".3"/><stop offset="1" stop-color="${P.comet}" stop-opacity="0"/></radialGradient>` +
    cometGradient(c1.len);

  const desc =
    'An animated 3D model of five rotating layers, top to bottom: ' +
    LAYERS.map((l) => `${l.name} (${l.tech})`).join('; ') +
    '.';
  return (
    svgOpen(NW, NH, 'The stack, layer by layer', desc) +
    `<defs>${defs}</defs><style>${css}</style>` +
    `<g class="wide"><g clip-path="url(#frame)">${wideLayout(c1)}</g></g>` +
    `<g class="narrow"><g clip-path="url(#frameN)">${narrowLayout()}</g></g></svg>`
  );
}
