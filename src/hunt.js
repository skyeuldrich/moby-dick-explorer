import { barberHarbor } from './barber-harbor.js';
import './hunt.css';

// Both prints and the moving gulls share the proof's 2640 × 2690 coordinates.
// Beale's upright plate starts 1160 pixels below the top of Barber's sky.
export const huntScene = `
  <div class="print-window">
    <div class="engraving">
      <img class="hunt-plate" width="2640" height="2690" decoding="async"
        src="${import.meta.env.BASE_URL}assets/archive/beale-barber-1839.webp"
        alt="A crew rows beneath a sperm whale’s enormous jaw. Above two distant ships the sky becomes the water beneath a sailboat in Nantucket Harbor. Three gulls wheel over the town."/>
      ${barberHarbor}
    </div>
  </div>
  <div class="plate-credit" aria-hidden="true"><cite>Between Sea and Sky</cite>Two engravings from 1839</div>`;

export function initHunt(stage) {
  const print = stage.querySelector('.engraving');
  const plate = print.querySelector('img');
  const credit = stage.querySelector('.plate-credit');
  const glow = stage.querySelector('.wick-light');
  const paper = stage.querySelector('.harbor-paper');
  const water = stage.querySelector('.harbor-water');
  let prepared = false;

  return function render(p, {width, stageHeight: height}, wickX, wickY, still) {
    if (!prepared && p >= .09 && p < .301) {
      prepared = true;
      plate.decode().catch(() => {}); // Scroll never waits for the print.
    }
    const ease = (start, end) => {
      const t = Math.max(0, Math.min(1, (p - start) / (end - start)));
      return t * t * (3 - 2 * t);
    };
    const flare = ease(.182, .1865);
    glow.style.opacity = still ? '0' : .81 * Math.sqrt(flare) * (1 - ease(.1855, .190));
    if (p <= .182 || p >= .301) return;
    // Expand the gradient radius inside the viewport, without scaling its layer.
    if (!still && p < .190) {
      glow.style.setProperty('--wick-x', wickX + 'px');
      glow.style.setProperty('--wick-y', wickY + 'px');
      glow.style.setProperty('--radius', (1.6 + 224 * flare ** 2) + 'vmax');
    }

    // Hold the crew, open to the ships, then follow the bright gap in the
    // clouds up to the sailboat. Reduced motion uses two fixed framings.
    const open = still ? 1 : ease(.191, .201);
    const land = still ? Number(p >= .211) : ease(.2035, .211);
    const close = Math.min(1, width / 690, height / 880);
    const wide = Math.min(1, width / 2640, still ? height * .83 / 2690 : 1);
    const shore = Math.min(1, Math.max(wide, height * .61 / 1100));
    const scale = close * (wide / close) ** open * (shore / wide) ** land;
    const centerX = 1550 - 230 * open - 65 * land * (1 - wide / shore);
    const x = width / 2 - centerX * scale;

    // Anchor the join itself as we zoom toward land so it travels down
    // continuously, even on tall screens that show the whole proof.
    const crew = Math.min(2220, 2690 - height / (2 * close));
    const fleet = still ? 1345 : Math.min(1925, 2690 - height / (2 * wide));
    const centerY = crew + (Math.max(1345, fleet) - crew) * open;
    const join = height / 2 + (1160 - centerY) * scale;
    const landing = Math.max(height * .985, height * .76 + 330 * shore);
    const y = join + (landing - join) * land - 1160 * scale;
    // Size the artwork in layout. A transformed full-size layer can need
    // a 7920 × 8070 backing surface on a 3× phone, even when zoomed out.
    print.style.left = x + 'px';
    print.style.top = y + 'px';
    print.style.width = 2640 * scale + 'px';
    credit.style.opacity = ease(.198, .201) * (1 - ease(.2035, .205));
    credit.style.transform = `translateY(${y + 2690 * scale}px)`;
    paper.style.opacity = still ? land : ease(.2075, .2115);
    water.style.opacity = .24 * land;
  };
}
