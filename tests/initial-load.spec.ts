import { test, expect } from '@playwright/test';

test('P01.H01: el menú no descarga los recursos de las obras', async ({ page }) => {
  test.setTimeout(90000);
  const paths: string[] = [];
  const errors: string[] = [];
  page.on('request', request => paths.push(new URL(request.url()).pathname));
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./?qa=1&seed=42');
  await expect(page.locator('#choose-work')).toBeVisible({ timeout: 30000 });
  const menu = await page.evaluate(() => performance.getEntriesByType('resource')
    .reduce((sum, item) => sum + (item as PerformanceResourceTiming).encodedBodySize, 0));
  expect(menu).toBeGreaterThan(0);
  expect(menu).toBeLessThan(45_000_000);
  expect(paths.filter(p => p.endsWith('/phase05f-r2/menu.mp3'))).toHaveLength(1);
  expect(paths.some(p => p.includes('/characters/hormigon/atlas/') ||
    p.includes('/bridge42b1/cinema/') || /\/(bridge|airport|road|water|construction)\.mp3$/.test(p))).toBe(false);
  await page.locator('#choose-work').click();
  await page.locator('#choose-MISSION_ROAD').click();
  await expect(page.locator('#ui')).toHaveAttribute('data-screen', 'game', { timeout: 45000 });
  expect(paths.some(p => p.includes('/characters/hormigon/atlas/'))).toBe(true);
  expect(paths.filter(p => p.endsWith('/phase05f-r2/road.mp3'))).toHaveLength(1);
  expect(paths.some(p => /\/(bridge|airport|water)\.mp3$/.test(p))).toBe(false);
  expect(errors).toEqual([]);
});
