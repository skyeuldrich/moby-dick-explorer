import { stages } from './atlas-itinerary.js';

// Chart units are thousandths of the original sheet width. The two inner
// 30° W meridians meet at x=0. Shear the scan to level its equator
// and straighten the meridians, then clip away the marginal tick marks.
const tileWidth = 922;
const archiveURL = (import.meta.env?.BASE_URL ?? '/') + 'assets/archive/';
const chartURL = archiveURL + 'maury-1851-whale-chart.webp';
// Native IIIF crop at (8050, 2300), registered to the same source pixels.
const cropURL = archiveURL + 'maury-1851-new-england.webp';
const scanUnits = pixels => pixels * 1000 / 10536;
const openingDetail = `<image class="maury-opening-detail" href="${cropURL}"
    x="${scanUnits(8050)}" y="${scanUnits(2300)}"
    width="${scanUnits(1750)}" height="${scanUnits(1400)}"/>`;
const sheet = x => `<svg x="${x}" y="54" width="${tileWidth + .04}" height="596" viewBox="0 54 ${tileWidth + .04} 596" overflow="hidden">
  <g transform="matrix(1 -.0047 .0046 1 -43.8 .20)">
    <image href="${chartURL}" width="1000" height="709.13"/>
    ${x < 0 ? openingDetail : ''}
  </g>
</svg>`;

// Each incoming curve extends the preceding stroke. Camera frames describe
// the area of paper to retain (center, minimum width and minimum height).
const stops = [
  [.30, 'M -105 294', [-104,295,42,51], 1],
  [.317, 'C -104 297 -102 306 -93 314', [-96,307,70,74], 2],
  [.338, 'C -70 333 -32 300 3 306', [-24,311,104,87], 3],
  [.355, 'C 18 312 23 346 14 370', [0,389,136,180], 4],
  [.375, 'C 15 410 -21 463 -49 502', [-7,440,146,185], 5],
  [.414, 'C -55 514 16 481 59 468', [1,445,164,170], 6],
  [.432, 'C 87 462 94 512 124 513 Q 134 514 145 511', [108,496,120,115], 7],
  [.45, 'C 169 507 185 540 206 545', [182,526,104,94], 8],
  [.469, 'C 228 549 248 498 270 482', [245,500,112,106], 9],
  [.49, 'C 294 462 326 440 340 429 Q 343 426.7 345.3 425.6', [341,425,34,34], 10],
  [.504, 'C 348.6 424.5 346.8 421.8 350 421 Q 353 420 354 417', [350,422,42,42], 11],
  [.52, 'Q 357 413 356 407 C 353 397 361 390 367 385 Q 375 379 379 370', [369,385,69,80], 12],
  [.534, 'C 381 364 380 358 385 356 Q 390 355 395 351', [388,355,52,55], 13],
  [.55, 'C 415 349 424 312 451 312', [429,326,91,81], 14],
  [.57, 'C 481 314 482 349 513 371', [487,347,110,110], 15],
  [.584, 'C 529 382 539 397 564 403', [538,389,96,84], 16],
  [.60, 'C 583 409 604 411 632 408', [587,406,145,100], 17],
];
const titles = {
  4: 'Cape Verde',
  10: 'Sunda Strait · Java Head',
  11: 'Java Sea · Ahab plans a northward passage',
  12: 'Philippine waters · inferred passage',
  17: 'Season-on-the-Line · Equatorial Pacific',
};
const holdEnd = .394;
export const atlasProgressFor = number => stops[number - 1][0];
const circle = 'M -7 -2 C -5 -7 6 -7 9 -3 S 8 3 2 4 S -10 4 -7 -2';
const mark = (name, d) => `<path data-mark="${name}" d="${d}" pathLength="1" stroke-dasharray="1" />`;
export const atlasCharts = `<svg class="maury-map" role="img" aria-label="The reconstructed Pequod voyage on Maury’s 1851 Whale Chart">
  <defs><linearGradient id="route-ink" gradientUnits="userSpaceOnUse" x1="550" x2="630"><stop stop-color="#aa2a20"/><stop offset="1" stop-color="#aa2a20" stop-opacity="0"/></linearGradient></defs>
  ${sheet(-tileWidth)}${sheet(0)}
  <g id="report" transform="translate(-46 488) rotate(-7)">
    <text x="-6" y="-7" transform="skewX(-6)">sperm?</text>
    <path class="rubbed-graphite" d="M -6 -3 Q -2 -8 6 -5"/>
    ${mark('first', circle)}
    ${mark('pressure', 'M -7 1 Q -10 -5 -2 -6')}
    ${mark('scratch', 'M -6 -8 l 18 -1.4 -16 2.2')}
    ${mark('revised', 'M -3 -2 C 0 -7 11 -6 13 -2 S 8 4 3 4 S -6 3 -3 -2')}
  </g>
  <path id="route" d="${stops.map(stop => stop[1]).join(' ')}"/>
</svg><p class="ground-caption"></p>`;
const unit = n => Math.max(0, Math.min(1,n));
const ease = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;

export function initAtlas(stage) {
  const svg = stage.querySelector('.maury-map');
  const route = svg.querySelector('#route');
  const caption = stage.querySelector('.ground-caption');
  // Measure cumulative lengths using the browser's own curve interpolation.
  const lengths = stops.map((_, i) => {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', stops.slice(0,i+1).map(stop => stop[1]).join(' '));
    return path.getTotalLength();
  });
  const total = lengths.at(-1);
  route.style.strokeDasharray = total;
  const report = svg.querySelector('#report');
  const marks = [...report.querySelectorAll('[data-mark]')].map(path => ({
    path, name: path.dataset.mark,
    window: { first: [.11, .26], pressure: [.31, .39], scratch: [.44, .52], revised: [.80, .94] }[path.dataset.mark],
  }));
  const smudge = report.querySelector('.rubbed-graphite');
  const word = report.querySelector('text');
  return (progress, w, h, reduced) => {
    let next = stops.findIndex(stop => stop[0] > progress);
    if (next < 0) next = stops.length-1;
    const prev = Math.max(0,next-1);
    const [arrival,,frame,number] = stops[prev];
    const start = number === 5 ? holdEnd : arrival;
    const t = ease(unit((progress-start)/(stops[next][0]-start || 1)));
    const fraction = reduced ? Math.round(t) : t;
    const distance = mix(lengths[prev],lengths[next],fraction);
    route.style.strokeDashoffset = (total-distance).toFixed(3);
    route.style.opacity = distance > .001 ? '1' : '0';
    const [cx,cy,width,height] = frame.map((v, i) => mix(v, stops[next][2][i], fraction));
    const scale = Math.min(w/width,h/height);
    // Keep a constant screen width while measuring the dash in chart units.
    route.style.strokeWidth = 3 / scale;
    const vw = w/scale, vh = h/scale;
    svg.setAttribute('viewBox', [cx-vw/2, Math.max(54, Math.min(650-vh,cy-vh/2)), vw,vh].join(' '));
    const active = t >= .5 ? stops[next][3] : number;
    stage.dataset.atlasStage = active;
    const title = titles[active] ?? stages[active-1].title;
    if (caption.textContent !== title) caption.textContent = title;
    caption.style.opacity = reduced || prev === next ? 1 : Math.max(1-unit(t/.32),unit((t-.70)/.30));
    const phase = unit((progress-atlasProgressFor(5))/(holdEnd-atlasProgressFor(5)));
    const beat = (a,b) => reduced ? Number(phase >= b) : ease(unit((phase-a)/(b-a)));
    const erased = beat(.60,.74);
    smudge.style.opacity = erased * .20;
    word.style.opacity = beat(.01,.10);
    for (const { path, name, window } of marks) {
      const draw = beat(...window);
      path.style.strokeDashoffset = 1 - draw;
      path.style.opacity = draw > 0 ? 1 : 0;
      if (name === 'first') path.style.opacity = draw * (1 - .77 * erased);
    }
  };
}
