// Single-stroke letterforms for the editorial handwriting. Both passes of a
// word use the same paths so the darker pencil lands on the original strokes.
const letters = {
  S: [5.6, 'M 5 -6.2 C 2 -7.5 .7 -5.8 1 -4.7 S 5.1 -3.5 4.5 -1.8 S 1 .4 .2 -1'],
  L: [5.4, 'M 2.7 -6.7 Q 1.7 -3.3 .5 -.6 Q 2.3 -1.6 4.8 -.5'],
  a: [4, 'M 3.2 -3.4 C 1.3 -5.2 .2 -2.2 .6 -1.1 S 2.6 -.4 3.3 -3.8 Q 2.4 -.4 3.8 -1'],
  e: [3.8, 'M .3 -2.3 Q 3.8 -2.5 2.8 -4 Q 1.2 -5 .6 -2.8 C -.3 -.5 1.4 .1 3.5 -1.1'],
  h: [4.5, 'M .3 -.5 Q 1.1 -3.7 2.1 -7.2 Q 1.6 -4.5 .9 -2.2 C 2.8 -5.7 4.4 -4.7 3.4 -2.3 Q 2.9 -.4 4.3 -1.2'],
  i: [2.4, 'M .6 -3.7 Q -.1 -1.6 .5 -.8 Q .9 -.5 2 -1.3', 'M 1 -5.3 l .14 -.2'],
  l: [2.9, 'M .5 -2.6 Q 4.3 -7.1 2.5 -7.3 Q 1.2 -7.1 .5 -3.7 Q -.2 .1 2.5 -1.2'],
  n: [4.3, 'M .1 -3.7 Q 1.4 -4.8 .5 -.6 C 2.2 -4.4 4.2 -5.6 3.5 -2.7 Q 2.6 -.3 4 -1.1'],
  o: [4, 'M 3.4 -3.6 C 2 -5.6 .4 -3.5 .4 -1.9 S 2 -.4 2.8 -1.6 Q 3.7 -3.1 3 -3.8 Q 3.4 -2.7 3.9 -2.7'],
  r: [3.5, 'M .2 -3.7 Q 1.3 -4.7 .5 -.7 Q 1.3 -4.9 3.1 -3.8'],
  s: [3.6, 'M .3 -2.7 Q 2.5 -5.7 2.6 -4.2 C 1.3 -3.2 3.4 -2.3 2.5 -1.2 Q 1.2 .3 .3 -.9'],
  t: [3.1, 'M 2.2 -6 Q .4 -2.5 .6 -1.2 Q 1.2 .1 2.8 -1.4', 'M .3 -3.7 l 2.9 -.4'],
  w: [5.2, 'M .2 -4 Q 1.1 -4.9 .6 -2.1 Q .7 .2 2.5 -3.4 Q 1.8 .7 4.5 -2.3 Q 5.1 -3.2 4.8 -3.9'],
  '-': [3.7, 'M .3 -2.6 l 2.6 -.3'],
  '?': [4, 'M .5 -5.6 Q 2 -7.7 3.3 -6.3 Q 4.2 -5.1 2.5 -4 Q 1.4 -3.5 1.4 -2.6', 'M 1.2 -1 l -.1 .2'],
};

const stroke = d => `<path d="${d}" pathLength="1"/>`;
function handwriting(text, x, y) {
  let advance = 0;
  const glyphs = [...text].map(letter => {
    const [width, ...paths] = letters[letter];
    const glyph = `<g transform="translate(${advance} 0)">${paths.map(stroke).join('')}</g>`;
    advance += width;
    return glyph;
  });
  return `<g transform="translate(${x} ${y})">${glyphs.join('')}</g>`;
}

const mark = (name, content) => `<g data-mark="${name}" opacity="0">${content}</g>`;
const line = (name, d) => mark(name, stroke(d));
const firstTurn = 'M 27 7 C 25.2 13.8 27.5 20.6 25 27.8 Q 23 31.4 22 34';
const crossing = 'Q 17.8 21.7 16 25 C 14.4 27.7 11.9 29.4 10.4 30';
const season = handwriting('Season-on-the-Line', 554, 392);

export const chartGraphite = `
  <g class="chart-graphite" id="report" transform="translate(-25 483)" aria-hidden="true">
    ${line('sighting', 'M -2 1 l 3.8 -2.2')}
    ${mark('seen', handwriting('seen', 2.2, -2.4))}
    ${mark('when', handwriting('when?', 19, -6))}
    ${mark('passage', stroke('M 2 8 Q 13 9 22 16 T 40 26') + stroke('M .5 12.4 Q 11 14 20.1 20.4 T 38.6 30.5'))}
    ${line('approach', 'M 51 -1.8 C 42 -1.7 33 1.4 27 7')}
    ${line('first-trace', firstTurn)}
    ${line('first', firstTurn)}
    ${line('revised', 'M 27 7 C 24 11 21.1 15.4 19.6 18.4 ' + crossing)}
    ${mark('earlier', handwriting('earlier', 2, 37.8))}
    ${line('pressure', 'M 19.6 18.4 ' + crossing)}
  </g>
  <g class="chart-graphite" id="equator-notes" aria-hidden="true">
    ${mark('abandoned', stroke('M 535 375 C 546 375 556 378 567 381') + stroke('M 612 372 Q 603 376 592 377') + stroke('M 637 398 Q 629 396 622 397'))}
    ${mark('season', season)}
    ${mark('season-retraced', season)}
  </g>`;

const markWindows = {
  sighting: [.02, .08],
  seen: [.07, .16],
  when: [.23, .32],
  passage: [.34, .46],
  approach: [.44, .52],
  'first-trace': [.52, .59],
  first: [.52, .59],
  revised: [.74, .84],
  earlier: [.80, .88],
  pressure: [.93, .985],
  abandoned: [.12, .55],
  season: [.27, .61],
  'season-retraced': [.73, .98],
};

const unit = n => Math.max(0, Math.min(1, n));
const ramp = (phase, start, end) => unit((phase - start) / (end - start));

export function initGraphite(group) {
  const marks = [...group.querySelectorAll('[data-mark]')].map(element => ({
    element,
    strokes: [...element.querySelectorAll('path')],
    name: element.dataset.mark,
    window: markWindows[element.dataset.mark],
    lastDraw: -1,
  }));

  // Both writing and erasing are functions of scroll position so the same
  // strokes and erased traces reappear in reverse order on the way back.
  return phase => {
    const erased = ramp(phase, .66, .72);
    for (const mark of marks) {
      let draw = ramp(phase, ...mark.window);
      if (mark.name === 'first') draw *= 1 - erased;
      if (draw === mark.lastDraw) continue;
      mark.lastDraw = draw;
      mark.element.setAttribute('opacity', draw > 0 ? '1' : '0');
      for (const [index, path] of mark.strokes.entries()) {
        path.style.strokeDashoffset = 1 - unit(draw * mark.strokes.length - index);
      }
    }
  };
}
