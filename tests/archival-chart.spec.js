import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { atlasProgressFor } from '../src/atlas-charts.js';
import { seek } from './helpers/seek.js';

test('the joined chart uses the documented 1851 Maury scan and links its source', async ({ page }) => {
  await page.goto('/#atlas-5');
  const rasters = await page.locator('.maury-map image').evaluateAll(images =>
    [...new Set(images.map(image => image.href.baseVal))]);
  expect(rasters.map(url => url.split('/').at(-1))).toEqual([
    'maury-1851-whale-chart.webp',
    'maury-1851-new-england.webp',
    'maury-1851-western-atlantic.webp',
    'maury-1851-eastern-atlantic.webp',
    'maury-1851-indian-ocean.webp',
    'maury-1851-java-borneo.webp',
    'maury-1851-pacific.webp',
  ]);
  const manifest = JSON.parse(readFileSync('public/assets/archive/manifest.json'));
  const record = 'https://collections.leventhalmap.org/search/commonwealth:x633f952x';
  for (const url of rasters) {
    const response = await page.request.get(url);
    expect(response.ok()).toBe(true);
    const asset = manifest.assets.find(entry => entry.file === url.split('/').at(-1));
    expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(asset.sha256);
    expect(asset.canonicalUrl).toBe(record);
  }
  await page.locator('.about-button').first().click();
  await expect(page.locator('#notes a').filter({hasText: /original chart/})).toHaveAttribute('href', record);
  await expect(page.locator('#notes a[href*="npgallery.nps.gov"]')).toHaveCount(1);
  await expect(page.locator('#notes')).toContainText(/150.*250/);
  await expect(page.locator(".maury-map > path")).toHaveCount(1);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`Atlantic return retains the westward bend and reverses at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const cape = atlasProgressFor(4);
    const plate = atlasProgressFor(5);
    const carrol = atlasProgressFor(6);
    const samples = [cape, (cape + plate) / 2, plate, (plate + carrol) / 2, carrol];
    async function snapshot() {
      return page.locator('#route').evaluate(path => {
        const distance = path.getTotalLength() - Number(path.style.strokeDashoffset);
        const {x, y} = path.getPointAtLength(distance);
        return {distance, x, y, camera: path.ownerSVGElement.getAttribute('viewBox')};
      });
    }
    const forward = [];
    for (const p of samples) {
      await seek(page, p);
      forward.push(await snapshot());
    }
    const bend = forward[2];
    const visible = await page.locator('#route').evaluate((path, point) => {
      const {x,y} = new DOMPoint(point.x, point.y).matrixTransform(path.getScreenCTM());
      return x > 0 && y > 0 && x < innerWidth && y < innerHeight;
    }, bend);
    expect(visible).toBe(true);
    expect(bend.x).toBeLessThan(forward[0].x);
    expect(bend.x).toBeLessThan(forward[4].x);
    for (let i = samples.length - 2; i >= 0; i--) {
      await seek(page, samples[i]);
      expect(await snapshot()).toEqual(forward[i]);
    }
  });
}
