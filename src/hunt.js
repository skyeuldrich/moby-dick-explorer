import './hunt.css';

// Coordinates refer to the upright 2640 × 1530 print, without its page margins.
export const huntScene = `
  <div class="hunt-scene">
    <img class="hunt-plate" width="2640" height="1530" decoding="async"
      src="${import.meta.env.BASE_URL}assets/archive/beale-1839-hunt.webp"
      alt="In Beale’s 1839 engraving Boats Attacking Whales, a crew in an open boat rows beneath a sperm whale’s enormous jaw. More boats lie among the breaking waves. Two ships wait on the horizon."/>
    <div class="plate-credit" aria-hidden="true"><cite>Boats Attacking Whales</cite>Thomas Beale · 1839</div>
  </div>
  <div class="wick-light" aria-hidden="true"></div>`;

export function initHunt(stage) {
  const scene = stage.querySelector('.hunt-scene');
  const plate = scene.querySelector('img');
  const credit = scene.querySelector('.plate-credit');
  const harbor = stage.querySelector('.harbor-scene');
  const glow = stage.querySelector('.wick-light');
  const harborPrint = harbor.querySelector('#barber-sheet');
  let prepared = false;
  let active = false;

  return function render(p, {width, stageHeight: height}, wickX, wickY, still) {
    // Give the browser the desk hold to decode the two existing image
    // requests. Never delay native scroll or wait on a failed decode.
    if (!prepared && p >= .09 && p < .211) {
      prepared = true;
      Promise.allSettled([plate.decode(), harborPrint.decode?.()]);
    }
    if (p <= .182 || p >= .212) {
      if (active) {
        scene.style.opacity = glow.style.opacity = '0';
        harbor.style.maskImage = '';
        active = false;
      }
      return;
    }
    active = true;
    const ease = (start, end) => {
      const t = Math.max(0, Math.min(1, (p - start) / (end - start)));
      return t * t * (3 - 2 * t);
    };
    // The wick blooms into the foam. Leave the desk in place below the light
    // until the engraving covers it, including when reversing mid-transition.
    const flare = ease(.182, .1865);
    glow.style.opacity = still ? '0' : .81 * Math.sqrt(flare) * (1 - ease(.1855, .190));
    glow.style.transform = `translate3d(${wickX}px,${wickY}px,0) scale(${.04 + flare ** 2 * 5.6})`;
    scene.style.opacity = ease(.185, .187) * (1 - ease(.211, .212));

    const open = still ? 1 : ease(.191, .201);
    const land = still ? 0 : ease(.204, .209);
    const portrait = width < height;
    // Keep the forward boat (x 1290–1700) together with the tip of
    // the jaw (x 1850). Never magnify the scan beyond one CSS px per pixel.
    const close = Math.min(1, width / 810, height / 880);
    const wide = Math.min(close, width / 2640);
    const scale = close * Math.pow(wide / close, open);
    const centerX = 1510 - 190 * open;
    const startY = Math.max(765, Math.min(1060, 1530 - height / (2 * close)));
    const x = width / 2 - centerX * scale;
    const y = height / 2 - (startY + (765 - startY) * open) * scale;
    // The ships sit on row 620. Move that horizon toward Barber’s shoreline.
    const shore = height * (portrait ? .69 : .72);
    const top = y + land * (shore - (y + 620 * scale));
    // Open the sky first. A moving, soft boundary keeps the two sets of
    // engraved lines from interfering across the entire frame.
    plate.style.opacity = still ? 1 : 1 - ease(.2075, .2095);
    const reveal = ease(.205, .2105) * 140;
    harbor.style.maskImage = still || reveal === 140 ? '' :
      `linear-gradient(black ${reveal - 40}%, transparent ${reveal}%)`;
    credit.style.opacity = still ? 1 : ease(.198, .201) * (1 - ease(.204, .206));
    credit.style.transform = `translateY(${top + 1530 * scale}px)`;
    plate.style.transform = `translate3d(${x}px,${top}px,0) scale(${scale})`;
  };
}
