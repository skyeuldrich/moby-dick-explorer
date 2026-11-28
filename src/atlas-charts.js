import { chapterLinks, oceans, stages } from './atlas-itinerary.js';

import { atlasStart, atlasEnd } from "./voyage-scroll.js";
const dwell = (atlasEnd - atlasStart) / 13;

// All anchors are in the reference image's own coordinate system. They
// frame maritime regions and provide no coordinates for the fictional ship.
const sheets = [
  {
    file: 'norie-1819-south-atlantic.webp', width: 3000, height: 1446,
    name: 'J. W. Norie · South Atlantic, 1819', record: 'jh3441523',
    entries: [
      [5, 310, 1120, 146, 88, 'Plate Ground'],
      [6, 1280, 798, 175, 83, 'Carrol Ground'],
      [7, 1900, 1170, 145, 48, 'Good Hope'],
    ],
    links: [
      [5, 'M 1030 86 C 850 215 770 405 654 646 S 475 931 360 1084'],
      [6, 'M 385 1122 C 740 1150 974 948 1160 848'],
      [7, 'M 1395 820 C 1550 875 1690 1125 1820 1169 S 1980 1187 2080 1158'],
    ],
  },
  {
    file: 'hobbs-1857-indian-ocean.webp', width: 1600, height: 884,
    name: 'J. S. Hobbs · Indian and part of the Pacific Oceans, 1857', record: '9w036d931',
    entries: [
      [8, 363, 767, 48, 29, 'Crozetts'],
      [9, 547, 555, 0, 0, 'Northeast toward Java', 'M 496 614 L 592 509 m -25 7 25 -7 -5 26'],
      [10, 813, 385, 28, 19, 'Java Head / Sunda'],
      [11, 882, 369, 34, 14, 'Java Sea · planned'],
      [12, 931, 215, 29, 40, 'Philippine waters · inferred'],
    ],
    links: [
      [8, 'M 143 673 C 204 711 272 751 329 767'],
      [9, 'M 392 753 C 455 704 470 610 520 573'],
      [10, 'M 573 528 C 648 465 710 419 790 391'],
      [11, 'M 817 386 Q 838 361 865 369', true],
      [12, 'M 890 368 Q 928 365 960 379 M 963 370 Q 963 340 981 311 M 977 302 Q 949 282 936 245', true],
    ],
  },
  {
    file: 'maury-1855-japan-islands.webp', width: 1600, height: 1696,
    name: 'W. L. Maury and S. Bent · China coast and Japan islands, 1855', record: 'x633f877k',
    entries: [
      [13, 485, 1235, 42, 67, 'Bashee Isles'],
      [14, 1300, 535, 107, 93, 'Japanese grounds'],
    ],
    links: [[14, 'M 527 1235 C 710 1240 849 978 1024 870 S 1236 736 1280 621']],
  },
  {
    file: 'maury-1851-whale-chart.webp', width: 1600, height: 1135,
    name: 'M. F. Maury · Whale chart, 1851', record: 'x633f952x',
    entries: [
      [15, 858, 551, 0, 0, 'Southeast toward the Line', 'M 817 509 L 913 600 m -27 -7 27 7 -5 -26'],
      [16, 1049, 626, 226, 25, 'Equatorial approaches'],
      [17, 1052, 661, 233, 23, 'Equatorial Pacific'],
    ],
    links: [[15, 'M 802 502 Q 847 541 905 588']],
  },
];

const sheetForStage = number => sheets.findIndex(sheet => sheet.entries.some(entry => entry[0] === number));

const sheetMarkup = sheets.map(({ file, width, height, entries, links }, index) => `
  <div class="atlas-sheet" data-sheet="${index}">
    <svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
      <image width="${width}" height="${height}" data-src="${import.meta.env.BASE_URL}assets/archive/${file}"/>
      ${links.map(([number, path, planned]) => `<path data-atlas-mark="${number}" class="atlas-connection ${planned ? 'atlas-planned' : ''}" d="${path}"/>`).join('')}
      ${entries.map(([number, x, y, rx, ry, label, direction]) => `
        <g data-atlas-mark="${number}" class="atlas-ground ${number === 11 || number === 12 ? 'atlas-planned' : ''}">
          ${direction ? `<path class="atlas-direction" d="${direction}"/>` : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`}
          <text x="${x}" y="${y - ry - 9}">${label}</text>
        </g>`).join('')}
    </svg>
  </div>`).join('');

export const atlasCharts = `<div class="atlas-folios" aria-hidden="true">${sheetMarkup}</div>`;

export const atlasControls = `<section class="atlas-ui" aria-label="Pequod atlas" inert>
  <div class="atlas-toolbar">
    <div class="atlas-mode" role="group" aria-label="Map layers">
      <button type="button" data-mode="evidence" aria-pressed="false">Narrative evidence</button>
      <button type="button" data-mode="reconstructed" aria-pressed="true">Reconstructed voyage</button>
    </div>
    <button type="button" class="atlas-open" aria-haspopup="dialog">Itinerary</button>
  </div>
  <div class="atlas-caption">
    <p class="atlas-folio"></p>
    <h2 class="atlas-title" tabindex="-1"></h2>
    <p class="atlas-note"></p>
    <p class="atlas-evidence"></p>
    <a class="atlas-credit" target="_blank" rel="noopener"></a>
  </div>
</section>`;

const stopProgress = [.326, .395, .478, .575];
export const atlasProgressFor = number => stopProgress[number - 1] ?? atlasStart + (number - 4.5) * dwell;

export function initAtlas(stage, seek) {
  const ui = stage.querySelector('.atlas-ui');
  const folios = stage.querySelector('.atlas-folios');
  const caption = ui.querySelector('.atlas-caption');
  const title = ui.querySelector('.atlas-title');
  const folio = ui.querySelector('.atlas-folio');
  const note = ui.querySelector('.atlas-note');
  const evidence = ui.querySelector('.atlas-evidence');
  const credit = ui.querySelector('.atlas-credit');
  const modes = [...ui.querySelectorAll('[data-mode]')];
  const open = ui.querySelector('.atlas-open');
  const dialog = document.querySelector('#atlas-itinerary');
  const pages = [...folios.querySelectorAll('.atlas-sheet')];
  const planes = pages.map(page => page.querySelector('svg'));
  const images = pages.map(page => page.querySelector('image'));
  const marks = [...folios.querySelectorAll('[data-atlas-mark]')];
  const stopBoundaries = [.365, .441, .526];
  let previousNumber;
  let previousMix;
  let previousActive;

  for (const mode of modes) {
    mode.addEventListener('click', () => {
      for (const item of modes) item.setAttribute('aria-pressed', String(item === mode));
      stage.classList.toggle('atlas-evidence-only', mode.dataset.mode === 'evidence');
    });
  }

  open.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.atlas-close').addEventListener('click', () => dialog.close());

  document.querySelectorAll('[data-atlas-jump]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const number = Number(link.dataset.atlasJump);
      if (dialog.open) dialog.close();
      history.pushState(null, '', link.hash);
      seek(atlasProgressFor(number));
      (number > 4 ? title : open).focus({ preventScroll: true });
    });
  });

  return function renderAtlas(progress, width, height, reduced) {
    const active = progress >= .312 && progress <= .615;
    if (active !== previousActive) {
      previousActive = active;
      ui.inert = !active;
      ui.style.visibility = active ? 'visible' : 'hidden';
    }
    if (progress < .28 || progress >= .72) return Number(progress >= .72);
    const extension = Math.max(0, (progress - atlasStart) / dwell);
    const number = progress < atlasStart
      ? 1 + stopBoundaries.filter(boundary => progress >= boundary).length
      : Math.min(17, 5 + Math.floor(extension));
    const sheetIndex = sheetForStage(number);
    const sheet = sheets[sheetIndex];
    if (previousNumber !== number) {
      previousNumber = number;
      const stop = stages[number - 1];
      stage.dataset.atlasStage = number;
      folio.textContent = `${oceans[stop.ocean]} · ${number} / 17`;
      title.textContent = stop.title;
      note.textContent = stop.note;
      evidence.innerHTML = `${stop.evidence} · ${chapterLinks(stop)}`;
      credit.textContent = sheet?.name ?? 'William Heather · Atlantic sea chart, 1797';
      credit.href = `https://collections.leventhalmap.org/search/commonwealth:${sheet?.record ?? 'kk91fr56g'}`;
      caption.hidden = !sheet;
      ui.classList.toggle('atlas-opening-ui', !sheet);
      marks.forEach(mark => {
        const markNumber = Number(mark.dataset.atlasMark);
        mark.classList.toggle('atlas-mark-current', markNumber === number);
        mark.classList.toggle('atlas-mark-past', markNumber < number);
      });
    }

    const mix = reduced ? Number(progress >= atlasStart) : Math.min(1, extension * 4);
    if (previousMix !== mix) {
      previousMix = mix;
      stage.classList.toggle('atlas-extension', mix > .5);
    }
    pages.forEach((page, index) => {
      const scan = images[index];
      if (index <= sheetIndex + 1 && !scan.hasAttribute('href')) {
        scan.setAttribute('href', scan.dataset.src);
      }
      const first = sheets[index].entries[0][0];
      const boundary = first - 5;
      const isIncoming = index > 0 && index === sheetIndex && extension < boundary + .23;
      const isOutgoing = index + 1 === sheetIndex && extension < (sheets[index + 1]?.entries[0][0] - 5) + .23;
      const turn = reduced ? 1 : Math.min(1, (extension - (sheets[sheetIndex]?.entries[0][0] - 5)) / .23);
      const alpha = index === sheetIndex ? (isIncoming ? turn : mix) : (isOutgoing ? 1 - turn : 0);
      const shift = reduced ? 0 : (isIncoming ? (1 - turn) * 9 : isOutgoing ? -turn * 7 : 0);
      page.style.opacity = alpha.toFixed(3);
      page.style.transform = shift ? `translateX(${shift.toFixed(2)}%)` : '';
      if (alpha <= 0 && index !== sheetIndex) return;
      const source = sheets[index];
      const entryIndex = Math.max(0, Math.min(source.entries.length - 1, number - first));
      const [, x, y] = source.entries[entryIndex];
      const next = source.entries[entryIndex + 1];
      const phase = next && !reduced && width <= 700 ? Math.max(0, (extension % 1 - .60) / .4) : 0;
      const frameX = next ? x + (next[1] - x) * phase : x;
      const frameY = next ? y + (next[2] - y) * phase : y;
      const plane = planes[index];
      const phone = width <= 700;
      const stageHeight = height * (phone ? .53 : .75);
      const scale = phone
        ? Math.max(width / (source.width * (index === 3 && number > 15 ? .35 : .28)), stageHeight / source.height)
        : Math.min(width / source.width, stageHeight / source.height);
      const planeWidth = source.width * scale;
      const planeHeight = source.height * scale;
      const offset = (viewport, length, center) => length > viewport
        ? Math.min(0, Math.max(viewport - length, viewport / 2 - center * scale))
        : (viewport - length) / 2;
      const minimumLabel = height <= 520 && !phone ? 13 : 16;
      const labelSize = `${Math.max(index === 0 ? 48 : 29, minimumLabel / scale)}px`;
      if (plane.style.getPropertyValue('--atlas-label-size') !== labelSize) {
        plane.style.setProperty('--atlas-label-size', labelSize);
      }
      plane.style.width = `${planeWidth}px`;
      plane.style.height = `${planeHeight}px`;
      plane.style.transform = `translate(${offset(width, planeWidth, frameX)}px,${offset(stageHeight, planeHeight, frameY)}px)`;
    });
    return mix;
  };
}
