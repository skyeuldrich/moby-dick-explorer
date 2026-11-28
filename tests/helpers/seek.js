import { fromScroll, toScroll } from '../../src/voyage-scroll.js';
import {expect} from '@playwright/test';

export async function seek(page, progress) {
  const actual = await page.evaluate(fraction => {
    const section = document.querySelector('#voyage');
    const range = section.offsetHeight - document.querySelector('.stage').offsetHeight;
    scrollTo(0, section.offsetTop + range * fraction);
    return (scrollY - section.offsetTop) / range;
  }, toScroll(progress));
  const expected = Number(fromScroll(actual).toFixed(5));
  await expect.poll(async () => Number(await page.locator('.stage').getAttribute('data-progress'))).toBe(expected);
  // The rounded progress can settle one frame before the last sub-pixel catch-up.
  await page.waitForTimeout(160);
}
