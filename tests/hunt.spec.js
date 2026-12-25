import { test, expect } from '@playwright/test';
import { fromScroll, toScroll } from '../src/voyage-scroll.js';
import { seek } from './helpers/seek.js';

test('extra distance for the hunt preserves reversible scene and atlas anchors', () => {
  const points = [0, .1, .182, .186, .197, .211, .235, .30, .45, .60, .72, .95, 1];
  const offsets = points.map(toScroll);
  expect(offsets[0]).toBe(0);
  expect(offsets.at(-1)).toBeCloseTo(1, 10);
  for (const [i, offset] of offsets.entries()) {
    if (i) expect(offset).toBeGreaterThan(offsets[i - 1]);
    expect(fromScroll(offset)).toBeCloseTo(points[i], 10);
  }
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test.describe(`Beale at ${width}px`, () => {
    test.use({ viewport: { width, height }, hasTouch: width === 390 });
    test('the boat and jaw stay in frame, the hunt opens and rewinds', async ({page}) => {
      await page.goto('/#hunt');
      const plate = page.locator('.hunt-plate');
      const scene = page.locator('.harbor-scene');
      await plate.evaluate(img => img.decode());
      await expect(plate).toHaveJSProperty('naturalWidth', 2640);
      await expect(plate).toHaveJSProperty('naturalHeight', 2690);
      await expect(plate).toHaveAttribute('src', /beale-barber-1839.webp$/);
      await expect(plate).toHaveAttribute('alt', /sperm whale/);
      await expect(page.locator('#notes')).toContainText('Boats Attacking Whales');
      await seek(page, .186);
      await expect(page.locator('.desk-objects')).toHaveJSProperty('inert', true);
      await expect(page.locator('.wick-light')).not.toHaveCSS('opacity', '0');
      const samples = [];
      for (const p of [.191, .196, .203]) {
        await seek(page, p);
        await expect(scene).toHaveCSS('opacity', '1');
        const box = await plate.boundingBox();
        const scale = box.width / 2640;
        expect(scale).toBeLessThanOrEqual(1);
        expect(box.x + 1290 * scale).toBeGreaterThan(0);
        expect(box.x + 1850 * scale).toBeLessThan(width);
        expect(box.y + 2090 * scale).toBeGreaterThan(0);
        expect(box.y + 2530 * scale).toBeLessThan(height);
        if (samples.length) expect(box.width).toBeLessThan(samples.at(-1).box.width);
        samples.push({ p, box });
      }
      expect(samples.at(-1).box.width).toBeCloseTo(width, 0);
      if (width === 390) {
        await expect(page.locator('.plate-credit')).toHaveCSS('opacity', '1');
        await expect(page.locator('.plate-credit')).toBeInViewport();
      }
      await seek(page, .22);
      await expect(page.locator('.harbor-scene')).toHaveCSS('mask-image', 'none');
      await expect(page.locator('.harbor-livelihood')).toHaveCSS('opacity', '1');
      for (const {p, box} of samples.reverse()) {
        await seek(page, p);
        expect(await plate.boundingBox()).toEqual(box);
      }
      await seek(page, .17);
      await expect(page.locator('.desk-objects')).toHaveJSProperty('inert', false);
      await expect(scene).toHaveCSS('opacity', '0');
    });

    test('one plate carries the ships up to the sailboat and back', async ({ page }) => {
      await page.goto('/#harbor');
      const plate = page.locator('.hunt-plate');
      const scene = page.locator('.harbor-scene');
      const samples = [];
      // One uninterrupted print. Follow the reflection down the frame as
      // the camera climbs past the ships, then retrace the same positions.
      let lastJoin = -Infinity;
      for (const p of [.204, .206, .208, .210, .22]) {
        await seek(page, p);
        const box = await plate.boundingBox();
        const scale = box.width / 2640;
        const join = box.y + 1160 * scale;
        expect(join).toBeGreaterThan(lastJoin);
        expect(join).toBeLessThan(height);
        lastJoin = join;
        expect(box.x + 1040 * scale).toBeGreaterThan(0);
        expect(box.x + 1040 * scale).toBeLessThan(width);
        await expect(scene).toHaveCSS('opacity', '1');
        await expect(plate).toHaveCSS('opacity', '1');
        const overlay = await page.locator('.barber-harbor').boundingBox();
        expect(overlay.y).toBeCloseTo(box.y, 1);
        expect(overlay.width).toBeCloseTo(box.width, 1);
        expect(overlay.height).toBeCloseTo(1120 * scale, 1);
        samples.push({ p, box });
      }
      for (const {p, box} of samples.reverse()) {
        await seek(page, p);
        expect(await plate.boundingBox()).toEqual(box);
      }
    });
  });
}

test('reduced motion retains one still print and keyboard access to the harbor', async ({ page }) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/');
  await seek(page, .17);
  // A page scroll can pass through several scenes before it comes to rest.
  async function pageTo(key, scene) {
    await page.evaluate(() => {
      window.pageSettled = new Promise(resolve =>
        document.addEventListener('scrollend', () => resolve(), { once: true }));
    });
    await page.keyboard.press(key);
    await page.evaluate(() => window.pageSettled);
    await expect(page.locator('.stage')).toHaveAttribute('data-scene', scene);
  }
  await pageTo('PageDown', 'hunt');
  const first = await page.locator('.hunt-plate').boundingBox();
  // Start the round trip one keyboard page before the harbor quotation.
  await seek(page, .199);
  const start = await page.evaluate(() => scrollY);
  await pageTo('PageDown', 'harbor');
  await pageTo('PageUp', 'hunt');
  expect(await page.evaluate(() => scrollY)).toBeCloseTo(start, 0);
  await seek(page, .207);
  expect(await page.locator('.hunt-plate').boundingBox()).toEqual(first);
  await expect(page.locator('.wick-light')).toHaveCSS('opacity', '0');
  await expect(page.locator('.harbor-scene')).toHaveCSS('mask-image', 'none');
});

test.describe('high-density phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

  test('the zoom stays within the viewport and defers the atlas until landfall', async ({page}) => {
    const requests = [];
    page.on('request', request => {
      if (request.resourceType() === 'image') requests.push(new URL(request.url()).pathname);
    });
    await page.goto('/#hunt');
    const plate = page.locator('.hunt-plate');
    await plate.evaluate(img => img.decode());
    await seek(page, .186);
    const glow = await page.locator('.wick-light').boundingBox();
    expect(glow.width).toBeLessThanOrEqual(390);
    expect(glow.height).toBeLessThanOrEqual(844);
    for (const p of [.191, .196, .203, .211, .203, .196, .191]) {
      await seek(page, p);
      const print = page.locator('.engraving');
      // The backing box follows the rendered width even at full pullback.
      const sizes = await print.evaluate(node => [node.offsetWidth, node.getBoundingClientRect().width]);
      expect(Math.abs(sizes[0] - sizes[1])).toBeLessThan(1);
      await expect(page.locator('.candle-scene')).toHaveCSS('display', 'none');
      await expect(page.locator('.chart')).toHaveCSS('display', 'none');
      await expect(page.locator('.ocean')).toHaveCSS('display', 'none');
    }
    expect(requests.some(path => path.includes('barber-1839-source.jpg'))).toBe(false);
    expect(requests.some(path => path.includes('barber-water.webp'))).toBe(true);
    expect(requests.some(path => path.includes('maury-1851'))).toBe(false);
    await seek(page, .235);
    await expect(page.locator('.maury-opening-detail')).toHaveAttribute('href', /new-england.webp$/);
    await seek(page, .31);
    await expect(page.locator('.chart')).toHaveCSS('opacity', '1');
    await seek(page, .203);
    await expect(plate).toBeInViewport();
    await expect(page.locator('.harbor-scene')).toHaveCSS('opacity', '1');
  });
});
