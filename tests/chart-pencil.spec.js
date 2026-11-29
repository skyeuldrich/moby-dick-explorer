import { test, expect } from '@playwright/test';
import { seek } from './helpers/seek.js';
import { atlasProgressFor } from '../src/atlas-charts.js';

async function reportState(page) {
  return page.locator('#report').evaluate(group => {
    const marks = Object.fromEntries([...group.querySelectorAll('[data-mark]')].map(node => [
      node.dataset.mark,
      { offset: Number(node.style.strokeDashoffset), opacity: Number(getComputedStyle(node).opacity) },
    ]));
    return {
      marks, camera: group.ownerSVGElement.getAttribute('viewBox'),
      route: document.querySelector('#route').style.strokeDashoffset,
    };
  });
}

for (const width of [1440, 390]) {
  test(`a single report is questioned, erased and redrawn during a camera hold at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/#atlas-5');
    const arrival = atlasProgressFor(5);
    await seek(page, arrival + .0055);
    const first = await reportState(page);
    expect(first.marks.first).toEqual({ offset: 0, opacity: 1 });
    expect(first.marks.scratch.opacity).toBe(0);
    expect(first.marks.revised.opacity).toBe(0);
    await seek(page, arrival + .0105);
    const scratched = await reportState(page);
    expect(scratched.marks.scratch).toEqual({ offset: 0, opacity: 1 });
    await seek(page, arrival + .015);
    const erased = await reportState(page);
    expect(erased.marks.first.opacity).toBeGreaterThan(0);
    expect(erased.marks.first.opacity).toBeLessThan(.5);
    expect(erased.marks.revised.opacity).toBe(0);
    await seek(page, arrival + .0185);
    const revised = await reportState(page);
    expect(revised.marks.revised).toEqual({ offset: 0, opacity: 1 });
    for (const state of [scratched, erased, revised]) {
      expect(state.camera).toBe(first.camera);
      expect(state.route).toBe(first.route);
    }
    await seek(page, arrival + .0055);
    expect(await reportState(page)).toEqual(first);
  });
}

test('reduced motion presents settled marks and the reading section explains the revision', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#atlas-5');
  await seek(page, atlasProgressFor(5) + .012);
  const { marks } = await reportState(page);
  for (const mark of Object.values(marks)) expect([0, 1]).toContain(mark.offset);
  expect(marks.scratch.opacity).toBe(1);
  expect(marks.revised.opacity).toBe(0);
  await expect(page.locator('#literary')).toContainText(/circle/i);
  await expect(page.locator('#literary')).toContainText(/redraw/i);
});
