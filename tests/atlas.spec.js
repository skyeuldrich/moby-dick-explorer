import { expect, test } from '@playwright/test';
import { seek } from './helpers/seek.js';
import { toScroll, atlasStart, atlasEnd } from '../src/voyage-scroll.js';

const stagePosition = number => atlasStart + (number - 4.5) * (atlasEnd - atlasStart) / 13;
const stages = [
  'Plate Ground', 'Carrol Ground', 'Cape of Good Hope', 'Off the Crozetts',
  'Northeast toward Java', 'Java Head and Sunda Strait', 'Java Sea and northbound waters',
  'Waters near the Philippines', 'Bashee Isles', 'Japanese sperm-whaling grounds',
  'Southeast toward the equator', 'Outskirts of the equatorial grounds', 'Season-on-the-Line',
];

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`seventeen-stage folios advance and reverse at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    const failed = [];
    page.on('pageerror', error => failed.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) failed.push(response.url());
    });
    await page.goto('/#atlas-4');
    const stage = page.locator('.stage');
    await expect(stage).toHaveAttribute('data-atlas-stage', '4');
    const sheetFor = number => number <= 7 ? 0 : number <= 12 ? 1 : number <= 14 ? 2 : 3;
    const orders = [
      stages.map((_, i) => i + 5),
      [17, 15, 14, 13, 12, 8, 7, 5],
    ];
    for (const order of orders) {
      for (const number of order) {
        await seek(page, stagePosition(number));
        await expect(stage).toHaveAttribute('data-atlas-stage', String(number));
        await expect(page.locator('.atlas-title')).toHaveText(stages[number - 5]);
        const sheet = page.locator(`.atlas-sheet[data-sheet="${sheetFor(number)}"]`);
        await expect(sheet).toHaveCSS('opacity', '1');
        await expect(sheet.locator('image')).toHaveAttribute('href', /\.webp$/);
        const bounds = await page.locator('.atlas-caption').boundingBox();
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
        expect(bounds.y + bounds.height).toBeLessThan(viewport.height);
      }
    }
    await seek(page, .585);
    await expect(page.locator('.regional-map')).toHaveCSS('opacity', '1');
    await expect(page.locator('.atlas-sheet').first()).toHaveCSS('opacity', '0');
    expect(failed).toEqual([]);
  });
}

test('evidence mode keeps named regions and narrated directions while removing interpretation', async ({ page }) => {
  await page.goto('/#atlas-6');
  const evidence = page.getByRole('button', { name: 'Narrative evidence' });
  const reconstructed = page.getByRole('button', { name: 'Reconstructed voyage' });
  await evidence.focus();
  await page.keyboard.press('Space');
  await expect(evidence).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.atlas-connection[data-atlas-mark="6"]')).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.atlas-ground[data-atlas-mark="6"]')).toHaveCSS('visibility', 'visible');
  await seek(page, stagePosition(9));
  await expect(page.locator('.atlas-ground[data-atlas-mark="9"] path')).toHaveCSS('visibility', 'visible');
  await seek(page, stagePosition(11));
  await expect(page.locator('.atlas-ground[data-atlas-mark="11"]')).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.atlas-evidence')).toContainText('Planned passage');
  await reconstructed.click();
  await expect(page.locator('.atlas-ground[data-atlas-mark="11"]')).toHaveCSS('visibility', 'visible');
  await seek(page, stagePosition(17));
  await expect(page.locator('.atlas-ground[data-atlas-mark="17"] ellipse')).toHaveCount(1);
  await expect(page.locator('[data-atlas-mark="17"] circle')).toHaveCount(0);
});

test('keyboard itinerary closes, returns focus and jumps to a shareable stage', async ({ page }) => {
  await page.goto('/#atlas-4');
  const open = page.getByRole('button', { name: 'Itinerary' });
  const dialog = page.getByRole('dialog', { name: 'The Pequod’s itinerary' });
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('li')).toHaveCount(17);
  await expect(dialog.getByRole('button', { name: 'Close itinerary' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await page.keyboard.press('Enter');
  const bashee = dialog.getByRole('link', { name: 'Bashee Isles', exact: true });
  await bashee.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.atlas-title')).toBeFocused();
  await expect(page).toHaveURL(/#atlas-13$/);
  await page.goBack();
  await expect(page.locator('.stage')).toHaveAttribute('data-atlas-stage', '4');
});

test('reduced motion switches sheets directly and holds the mobile frame during a stage', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#atlas-8');
  const sheet = page.locator('.atlas-sheet[data-sheet="1"]');
  const transform = await sheet.locator('svg').evaluate(node => node.style.transform);
  await seek(page, stagePosition(8) + .00036);
  expect(await sheet.locator('svg').evaluate(node => node.style.transform)).toBe(transform);
  await seek(page, stagePosition(13));
  await expect(sheet).toHaveCSS('opacity', '0');
  await expect(page.locator('.atlas-sheet[data-sheet="2"]')).toHaveCSS('transform', 'none');
  expect(toScroll(stagePosition(17)) - toScroll(stagePosition(5))).toBeGreaterThan(.3);
});

test('each sheet turn shows both pages and can be traversed in reverse', async ({ page }) => {
  await page.goto('/#atlas-4');
  for (const [index, arrival] of [5, 8, 13, 15].entries()) {
    const switchAt = stagePosition(arrival) - .5 * (atlasEnd - atlasStart) / 13;
    const arriving = page.locator('.atlas-sheet').nth(index);
    const leaving = index ? page.locator('.atlas-sheet').nth(index - 1) : page.locator('.regional-map');
    const opacity = node => node.evaluate(element => Number(getComputedStyle(element).opacity));
    await seek(page, switchAt + .0001);
    expect(await opacity(arriving)).toBeGreaterThan(0);
    expect(await opacity(arriving)).toBeLessThan(1);
    expect(await opacity(leaving)).toBeGreaterThan(0);
    await seek(page, stagePosition(arrival));
    expect(await opacity(arriving)).toBe(1);
    expect(await opacity(leaving)).toBe(0);
    await seek(page, switchAt - .0001);
    expect(await opacity(arriving)).toBe(0);
    expect(await opacity(leaving)).toBe(1);
  }
});
