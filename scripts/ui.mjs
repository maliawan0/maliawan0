// Small clickable pieces: the chapter buttons under the hero, the contact
// buttons at the end, and the comet rule between sections. Buttons carry
// their own dark pill, the rule uses mid-tones, so both work on GitHub's light
// and dark themes.

import { P, SANS, EASE_SINE, REDUCED, n, svgOpen } from './lib.mjs';

const STAR = 'M0,-13C1.6,-4 4,-1.6 13,0C4,1.6 1.6,4 0,13C-1.6,4 -4,1.6 -13,0C-4,-1.6 -1.6,-4 0,-13Z';

function button({ label, time = '', tint, phase, desc }) {
  const W = 360;
  const H = 88;
  const css =
    REDUCED +
    `.st{animation:st 3.6s ${EASE_SINE} ${n(-phase, 2)}s infinite}@keyframes st{0%,100%{transform:scale(.7) rotate(0deg)}50%{transform:scale(1.12) rotate(45deg)}}` +
    `.sw{animation:sw 6.5s ${EASE_SINE} ${n(phase * 1.3, 2)}s infinite}@keyframes sw{0%{transform:translateX(0)}24%,100%{transform:translateX(540px)}}`;
  return (
    svgOpen(W, H, label, desc) +
    `<defs><clipPath id="pill"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="42"/></clipPath>` +
    `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0D1036"/><stop offset="1" stop-color="#2A2168"/></linearGradient></defs>` +
    `<style>${css}</style>` +
    `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="42" fill="url(#bg)" stroke="${tint}" stroke-opacity=".6" stroke-width="2"/>` +
    `<g clip-path="url(#pill)"><g transform="skewX(-22)"><rect class="sw" x="-70" y="0" width="44" height="${H}" fill="#fff" opacity=".14"/></g></g>` +
    `<g transform="translate(50,44)"><path class="st" d="${STAR}" fill="${tint}"/></g>` +
    `<g font-family="${SANS}"><text x="80" y="55" font-size="31" font-weight="600" fill="${P.moon}">${label}</text>` +
    (time
      ? `<text x="332" y="54" text-anchor="end" font-size="21" font-weight="600" fill="${tint}" opacity=".9" style="font-variant-numeric:tabular-nums">${time}</text>`
      : '') +
    `</g></svg>`
  );
}

function rule() {
  const W = 1280;
  const H = 44;
  const y = 22;
  const marks = [[150, 10, 0.5], [372, 33, 0.38], [640, 9, 0.6], [905, 34, 0.42], [1130, 11, 0.5]];
  const css =
    REDUCED +
    `.tw{animation:tw 4s ${EASE_SINE} infinite}@keyframes tw{50%{opacity:.15}}` +
    `.run{opacity:0;animation:run 9s linear 1s infinite}` +
    `@keyframes run{0%{transform:translateX(0);opacity:0;animation-timing-function:cubic-bezier(.45,0,.4,1)}3%{opacity:1}24%{opacity:1}28%,100%{transform:translateX(1150px);opacity:0}}`;
  return (
    svgOpen(W, H, 'Section break', 'A comet runs along a thin horizon line.') +
    `<defs><linearGradient id="line" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="1240" y2="0">` +
    `<stop offset="0" stop-color="#8E78D8" stop-opacity="0"/><stop offset=".5" stop-color="#8E78D8" stop-opacity=".75"/><stop offset="1" stop-color="#8E78D8" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="tail" gradientUnits="userSpaceOnUse" x1="-120" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${P.rose}" stop-opacity="0"/><stop offset="1" stop-color="${P.rose}"/></linearGradient></defs>` +
    `<style>${css}</style>` +
    `<path d="M40,${y}H1240" stroke="url(#line)" stroke-width="1.5"/>` +
    marks
      .map(
        ([x, my, s], i) =>
          `<g transform="translate(${x},${my}) scale(${s})"><path class="tw" style="animation-delay:${n(-i * 0.9)}s" d="${STAR}" fill="#8E78D8"/></g>`,
      )
      .join('') +
    `<g transform="translate(60,${y})"><g class="run"><path d="M-120,0H0" stroke="url(#tail)" stroke-width="2.6" stroke-linecap="round"/><circle r="3" fill="${P.rose}"/></g></g></svg>`
  );
}

export function ui() {
  const nav = [
    ['profile', 'Profile', '19:20', P.sakura],
    ['stack', 'Stack', '21:30', P.comet],
    ['work', 'Work', '02:10', '#B6A4FF'],
    ['contact', 'Contact', '05:52', P.lamp],
  ];
  const links = [
    ['linkedin', 'LinkedIn', P.comet],
    ['email', 'Email', P.sakura],
    ['leetcode', 'LeetCode', P.lamp],
    ['hackerrank', 'HackerRank', '#63E0CF'],
  ];
  const out = { 'rule.svg': rule() };
  nav.forEach(([id, label, time, tint], i) => {
    out[`nav-${id}.svg`] = button({ label, time, tint, phase: i * 0.8, desc: `Jump to the ${label} section.` });
  });
  links.forEach(([id, label, tint], i) => {
    out[`link-${id}.svg`] = button({ label, tint, phase: i * 0.8, desc: `Open ${label}.` });
  });
  return out;
}
