import { test, expect } from '@playwright/test';
import { seek } from './helpers/seek.js';
import { atlasProgressFor } from '../src/atlas-charts.js';

async function chartState(page, group) {
  return page.locator(group).evaluate(element => {
    const marks = Object.fromEntries([...element.querySelectorAll('[data-mark]')].map(mark => [
      mark.dataset.mark,
      { offsets: [...mark.querySelectorAll('path')].map(path => Number(path.style.strokeDashoffset)),
        opacity: Number(getComputedStyle(mark).opacity) },
    ]));
    return {
      marks, camera: element.ownerSVGElement.getAttribute('viewBox'),
      route: document.querySelector('#route').style.strokeDashoffset,
    };
  });
}

function drawn(mark) {
  expect(mark.opacity).toBe(1);
  expect(mark.offsets.every(offset => offset === 0)).toBe(true);
}

for (const width of [1440, 390]) {
  test(`Plate Ground keeps the observation and redraws only the projected approach at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/#atlas-5');
    const arrival = atlasProgressFor(5);
    await seek(page, arrival + .012);
    const first = await chartState(page, '#report');
    for (const name of ['sighting', 'species', 'passage', 'approach', 'first']) {
      drawn(first.marks[name]);
    }
    expect(first.marks.revised.opacity).toBe(0);

    await seek(page, arrival + .0139);
    const erased = await chartState(page, '#report');
    expect(erased.marks.first.opacity).toBe(0);
    drawn(erased.marks['first-trace']);
    expect(erased.marks.revised.opacity).toBe(0);
    expect(erased.marks.sighting).toEqual(first.marks.sighting);

    await seek(page, arrival + .0173);
    const revised = await chartState(page, '#report');
    drawn(revised.marks.revised);
    expect(revised.marks.pressure.opacity).toBe(0);

    await seek(page, arrival + .0189);
    const pressed = await chartState(page, '#report');
    drawn(pressed.marks.pressure);
    for (const state of [erased, revised, pressed]) {
      expect(state.camera).toBe(first.camera);
      expect(state.route).toBe(first.route);
      expect(state.marks.sighting).toEqual(first.marks.sighting);
      expect(state.marks.species).toEqual(first.marks.species);
    }
    await seek(page, arrival + .0139);
    expect(await chartState(page, '#report')).toEqual(erased);
    await seek(page, arrival + .012);
    expect(await chartState(page, '#report')).toEqual(first);
  });
}

test('the Season-on-the-Line retraces the same chart lettering and rewinds', async ({ page }) => {
  await page.goto('/#atlas-16');
  await seek(page, .5944);
  const faint = await chartState(page, '#equator-notes');
  drawn(faint.marks.season);
  expect(faint.marks['season-retraced'].opacity).toBe(0);
  await seek(page, .603);
  const pressed = await chartState(page, '#equator-notes');
  drawn(pressed.marks['season-retraced']);
  const [original, retraced] = await page.locator('#equator-notes [data-mark^="season"]').evaluateAll(
    groups => groups.map(group => group.innerHTML.replace(/style="[^"]*"/g, '')),
  );
  expect(retraced).toBe(original);
  await seek(page, .5944);
  expect(await chartState(page, '#equator-notes')).toEqual(faint);
});

test('reduced motion holds legible graphite and the reading describes the calculation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#atlas-5');
  const { marks } = await chartState(page, '#report');
  for (const name of ['sighting', 'first-trace', 'revised', 'pressure']) drawn(marks[name]);
  expect(marks.first.opacity).toBe(0);
  await page.goto('/#atlas-17');
  drawn((await chartState(page, '#equator-notes')).marks['season-retraced']);
  await expect(page.locator('#literary')).toContainText(/tick marked “Sp. Wh.”/);
  await expect(page.locator('#literary')).toContainText(/“The Line” is the equator/);
  await expect(page.locator('.ground-caption')).toHaveText('Equatorial Pacific · the following season');
  await expect(page.locator('#literary')).toContainText(/a year to hunt elsewhere before the next Season-on-the-Line/);
});
