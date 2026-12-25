import { stages } from './atlas-itinerary.js';

// Chart units are thousandths of the original sheet width. The two inner
// 30° W meridians meet at x=0. Shear the scan to level its equator
// and straighten the meridians, then clip away the marginal tick marks.
const tileWidth = 922;
const archiveURL = (import.meta.env?.BASE_URL ?? '/') + 'assets/archive/';
const chartURL = archiveURL + 'maury-1851-whale-chart.webp';
// Native IIIF regions share the base sheet's pixel registration.
const scanUnits = pixels => pixels * 1000 / 10536;
const detail = (file, x, y, width, height, className) => `<image class="${className}" data-src="${archiveURL}${file}"
    x="${scanUnits(x)}" y="${scanUnits(y)}"
    width="${scanUnits(width)}" height="${scanUnits(height)}"/>`;
const westDetails = [
  detail('maury-1851-new-england.webp', 8050, 2300, 1750, 1400, 'maury-opening-detail'),
  detail('maury-1851-western-atlantic.webp', 8400, 2550, 1850, 3400, 'maury-western-atlantic'),
].join('');
const eastDetails = [
  detail('maury-1851-eastern-atlantic.webp', 360, 2450, 1450, 3200, 'maury-eastern-atlantic'),
  detail('maury-1851-indian-ocean.webp', 1060, 4250, 2500, 2150, 'maury-indian-ocean'),
  detail('maury-1851-java-borneo.webp', 3000, 2750, 2550, 2350, 'maury-java-detail'),
  detail('maury-1851-pacific.webp', 4660, 2400, 3110, 2650, 'maury-pacific'),
].join('');
const sheet = x => `<svg x="${x}" y="54" width="${tileWidth + .04}" height="596" viewBox="0 54 ${tileWidth + .04} 596" overflow="hidden">
  <g transform="matrix(1 -.0047 .0046 1 -43.8 .20)">
    <image data-src="${chartURL}" width="1000" height="709.13"/>
    ${x < 0 ? westDetails : eastDetails}
  </g>
</svg>`;

// Each incoming curve extends the preceding stroke. Camera frames describe
// the area of paper to retain (center, minimum width and minimum height).
const stops = [
  [.30, 'M -105 294', [-104,295,52,87], 1],
  [.317, 'C -104 297 -102 306 -93 314', [-96,307,70,92], 2],
  [.338, 'C -70 333 -32 300 3 306', [-24,311,104,87], 3],
  [.355, 'C 18 312 23 346 14 370', [0,389,136,180], 4],
  [.375, 'C 15 410 -21 463 -49 502', [-7,440,146,185], 5],
  [.414, 'C -55 514 16 481 59 468', [1,445,164,170], 6],
  [.432, 'C 87 462 94 512 124 513 Q 134 514 145 511', [108,496,120,115], 7],
  [.45, 'C 169 507 185 540 206 545', [182,526,104,94], 8],
  [.469, 'C 228 549 248 498 270 482', [245,500,112,106], 9],
  [.49, 'C 294 462 326 440 340 429 Q 343 426.7 345.3 425.6', [341,425,47,100], 10],
  [.504, 'C 348.6 424.5 346.8 421.8 350 421 Q 353 420 354 417', [350,422,47,100], 11],
  [.52, 'Q 357 413 356 407 C 353 397 361 390 367 385 Q 375 379 379 370', [369,385,69,100], 12],
  [.534, 'C 381 364 380 358 385 356 Q 390 355 395 351', [388,355,58,100], 13],
  [.55, 'C 415 349 424 312 451 312', [429,326,91,92], 14],
  [.57, 'C 481 314 482 349 513 371', [487,347,110,110], 15],
  [.584, 'C 529 382 539 397 564 403', [538,389,96,92], 16],
  [.60, 'C 583 409 604 411 632 408', [587,406,145,100], 17],
];
const titles = {
  4: 'Cape Verde',
  10: 'Sunda Strait · Java Head',
  11: 'Java Sea · Ahab plans a northward passage',
  12: 'Philippine waters · inferred passage',
  17: 'Equatorial Pacific · the following season',
};
export const atlasProgressFor = number => stops[number - 1][0];
export const atlasCharts = `<svg class="maury-map" role="img" aria-label="The reconstructed Pequod voyage on Maury’s 1851 Whale Chart">
  <defs><linearGradient id="route-ink" gradientUnits="userSpaceOnUse" x1="550" x2="630"><stop stop-color="#aa2a20"/><stop offset="1" stop-color="#aa2a20" stop-opacity="0"/></linearGradient></defs>
  ${sheet(-tileWidth)}${sheet(0)}
  <path id="route" d="${stops.map(stop => stop[1]).join(' ')}"/>
</svg><p class="ground-caption"></p>`;
const unit = n => Math.max(0, Math.min(1,n));
const ease = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;

export const atlasPreload = .22;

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
  const images = svg.querySelectorAll('image[data-src]');
  let loaded = false;
  return (progress, w, h, reduced) => {
    // Start the scans during the harbor hold, ahead of the swell at .26.
    // Atlas hash links enter here immediately, including on initial load.
    if (!loaded && progress >= atlasPreload) {
      images.forEach(image => image.setAttribute('href', image.dataset.src));
      loaded = true;
    }
    let next = stops.findIndex(stop => stop[0] > progress);
    if (next < 0) next = stops.length-1;
    const prev = Math.max(0,next-1);
    const [arrival,,frame,number] = stops[prev];
    const t = ease(unit((progress-arrival)/(stops[next][0]-arrival || 1)));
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
  };
}
