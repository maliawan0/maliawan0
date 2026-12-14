// Night. The stack as an exploded 3D model: five slabs turning about one
// axis, lit from the upper left, with a request pinging down through them.
// A square slab repeats every quarter turn, so the loop covers 90 degrees.

import {
  P, SANS, JP, EASE_OUT, EASE_SINE, REDUCED, TWINKLE_CSS,
  n, rng, mix, dot, norm, rad, rotX, rotY, project, stars, comet, cometGradient, svgOpen,
} from './lib.mjs';

export const LAYERS = [
  { name: 'Interface', tech: 'React, Next.js, TypeScript, Tailwind CSS, React Native', color: '#FF9A76' },
  { name: 'API', tech: 'FastAPI, Rails, Go, Node.js, WebSockets', color: '#F2709C' },
  { name: 'Intelligence', tech: 'PyTorch, diffusion models, RAG, LLM gateways, MCP', color: '#9C7BFF' },
  { name: 'Data and queues', tech: 'PostgreSQL, Redis, MongoDB, Celery, SQS', color: '#5AA9FF' },
  { name: 'Cloud', tech: 'AWS ECS Fargate, Terraform, Docker, GitHub Actions', color: '#63E0CF' },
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

export function stack() {
  const W = 1280;
  const H = 640;
  const view = { cx: 366, cy: 326, scale: 92, D: 30 };
  const HALF = 1.1;
  const THICK = 0.24;
  const SPACING = 1.2;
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

  const poly = (face, fills) => {
    const frames = thetas.map((t) => face.map((v) => pt(project(turn(t)(v), view))).join(' '));
    let anim = `<animate attributeName="points" ${common} values="${frames.join(';')}"/>`;
    if (Array.isArray(fills)) anim += `<animate attributeName="fill" ${common} values="${fills.join(';')}"/>`;
    const fill = Array.isArray(fills) ? fills[0] : fills;
    return `<polygon points="${frames[0]}" fill="${fill}">${anim}</polygon>`;
  };

  let slabs = '';
  let callouts = '';
  const calloutX = view.cx + 196;
  for (let i = LAYERS.length - 1; i >= 0; i--) {
    const { name, tech, color } = LAYERS[i];
    const yc = (2 - i) * SPACING;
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
      `<g class="bob" style="animation-delay:${n(-0.55 * i, 2)}s">` +
      poly(left, shade([-1, 0, 0])) +
      poly(front, shade([0, 0, 1])) +
      poly(top, mix(color, '#ffffff', 0.2)) +
      `<path class="dec" style="animation-delay:${n(0.24 * i, 2)}s" d="${decorFrames[0]}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="2" stroke-linejoin="round">` +
      `<animate attributeName="d" ${common} values="${decorFrames.join(';')}"/></path></g>`;

    const y = project(tilt([0, yc, 0]), view)[1];
    callouts +=
      `<g class="co" style="animation-delay:${n(0.35 + 0.09 * i, 2)}s">` +
      `<circle class="pg" style="animation-delay:${n(0.24 * i, 2)}s" cx="${calloutX}" cy="${n(y)}" r="5.5" fill="${color}"/>` +
      `<path d="M${calloutX + 12},${n(y)}H${calloutX + 56}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>` +
      `<text x="${calloutX + 74}" y="${n(y + 9.5)}" font-size="30" font-weight="700" fill="${mix(color, '#ffffff', 0.28)}">${name}</text>` +
      `<text x="${calloutX + 74}" y="${n(y + 39)}" font-size="21" fill="${P.moon}" opacity=".82">${tech}</text></g>`;
  }
  // callouts were built bottom-up; the stagger runs top-down either way

  const c1 = comet({ id: 's1', x: 760, y: 40, angle: 18, travel: 420, len: 110, period: 15, delay: 2.5, share: 5 });
  const css = [
    REDUCED,
    TWINKLE_CSS,
    c1.css,
    `.bob{animation:bob 5.5s ${EASE_SINE} infinite}@keyframes bob{50%{transform:translateY(-7px)}}`,
    `.dec{animation:dp 5.2s ease-out infinite}@keyframes dp{0%,100%{stroke-opacity:.38}4%{stroke-opacity:1}24%{stroke-opacity:.38}}`,
    `.pg{transform-box:fill-box;transform-origin:center;animation:pg 5.2s ease-out infinite}@keyframes pg{0%,100%{transform:scale(1)}4%{transform:scale(1.9)}24%{transform:scale(1)}}`,
    `.co{animation:co .7s ${EASE_OUT} backwards}@keyframes co{from{transform:translateX(-22px);opacity:0}}`,
    `.gw{animation:gw 5.5s ${EASE_SINE} infinite}@keyframes gw{50%{opacity:.55}}`,
  ].join('');

  const defs =
    `<clipPath id="frame"><rect width="${W}" height="${H}" rx="26"/></clipPath>` +
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090C2B"/><stop offset=".6" stop-color="#141848"/><stop offset="1" stop-color="#241E5C"/></linearGradient>` +
    `<radialGradient id="neb"><stop offset="0" stop-color="${P.violet}" stop-opacity=".34"/><stop offset="1" stop-color="${P.violet}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="under"><stop offset="0" stop-color="${P.comet}" stop-opacity=".3"/><stop offset="1" stop-color="${P.comet}" stop-opacity="0"/></radialGradient>` +
    cometGradient(c1.len);

  const body =
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    `<ellipse cx="1040" cy="560" rx="520" ry="260" fill="url(#neb)"/><ellipse cx="240" cy="120" rx="380" ry="200" fill="url(#neb)" opacity=".6"/>` +
    stars(rng(2130), 120, 12, 12, W - 12, H - 20, 0.3) +
    c1.svg +
    `<ellipse class="gw" cx="${view.cx}" cy="590" rx="230" ry="34" fill="url(#under)"/>` +
    slabs +
    `<g font-family="${SANS}">${callouts}</g>` +
    `<text x="48" y="62" font-family="${SANS}" font-size="20" fill="${P.moon}" opacity=".82"><tspan font-weight="700">21:30</tspan><tspan dx="12" font-family="${JP}">夜</tspan></text>`;

  const desc =
    'An animated 3D model of five rotating layers, top to bottom: ' +
    LAYERS.map((l) => `${l.name} (${l.tech})`).join('; ') +
    '.';
  return (
    svgOpen(W, H, 'The stack, layer by layer', desc) +
    `<defs>${defs}</defs><style>${css}</style><g clip-path="url(#frame)">${body}</g></svg>`
  );
}
