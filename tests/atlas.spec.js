import { test, expect } from '@playwright/test';

const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
];

async function routeState(page) {
  return page.locator('#route').evaluate(path => {
    const length = path.getTotalLength() - Number(path.style.strokeDashoffset);
    const tip = path.getPointAtLength(length);
    const screen = tip.matrixTransform(path.getScreenCTM());
    return { length, x: tip.x, screenX: screen.x, screenY: screen.y,
      camera: document.querySelector('.maury-map').getAttribute('viewBox') };
  });
}

for (const viewport of viewports) {
  test(`all stage links reach successive points on one visible route at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/#atlas-1');
    const stage = page.locator('.stage');
    const path = page.locator('#route');
    await expect(path).toHaveCount(1);
    // Dash lengths use chart units at every zoom. Non-scaling stroke would
    // repeat the dash across the screen and split the visible voyage.
    await expect(path).toHaveCSS('vector-effect', 'none');
    const drawing = await path.getAttribute('d');
    expect(drawing.match(/m/gi)).toHaveLength(1);
    const stops = [];
    for (let number = 1; number <= 17; number++) {
      await page.evaluate(n => { location.hash = 'atlas-' + n; }, number);
      await expect(stage).toHaveAttribute('data-atlas-stage', String(number));
      const state = await routeState(page);
      expect(state.screenX).toBeGreaterThan(0);
      expect(state.screenX).toBeLessThan(viewport.width);
      expect(state.screenY).toBeGreaterThan(0);
      expect(state.screenY).toBeLessThan(viewport.height);
      if (stops.length) expect(state.length).toBeGreaterThan(stops.at(-1).length);
      expect(await path.getAttribute('d')).toBe(drawing);
      stops.push(state);
    }
    expect(stops[4].x).toBeLessThan(stops[3].x);
    expect(stops[5].x).toBeGreaterThan(stops[4].x);

    for (const number of [13, 10, 6, 5, 4, 1]) {
      await page.evaluate(n => { location.hash = 'atlas-' + n; }, number);
      await expect(stage).toHaveAttribute('data-atlas-stage', String(number));
      const state = await routeState(page);
      // Scroll offsets round to physical pixels at a hash landing.
      expect(state.screenX).toBeCloseTo(stops[number - 1].screenX, 0);
      expect(state.screenY).toBeCloseTo(stops[number - 1].screenY, 0);
      expect(state.length).toBeCloseTo(stops[number - 1].length, 0);
    }
  });
}

test('scroll voyage has no atlas, itinerary or pencil controls', async ({ page }) => {
  await page.goto('/#atlas-5');
  for (const name of ['Narrative evidence', 'Reconstructed voyage', 'Itinerary',
    'First thought', 'Revised', 'Follow scroll']) {
    await expect(page.getByRole('button', { name, exact: true, includeHidden: true })).toHaveCount(0);
  }
  await expect(page.locator('#atlas-itinerary, .route-transcript, .hotspot')).toHaveCount(0);
  await expect(page.locator('#literary')).toContainText(/The Chart\s*·\s*Ch\. 44/i);
});
