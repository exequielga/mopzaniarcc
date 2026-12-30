import { test, expect } from '@playwright/test';

test('P01.07 comparte audio entre menú, selector, carretera y regreso', async ({ page }) => {
  test.setTimeout(120000);
  const paths: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (/\.(wav|mp3|ogg)$|\/menu42a\/audio\.json$/i.test(path)) paths.push(path);
  });
  await page.goto('./?qa=1&audit=1&seed=42');
  await page.locator('#sound').click();
  const music = () => page.evaluate(() => (window as any).__MOPZANIA_MENU_QA__?.().audio.playing);
  await expect.poll(music).toBe(true);
  const menuCount = paths.length;
  await page.locator('#choose-work').click();
  await expect(page.locator('#choose-MISSION_ROAD')).toBeVisible();
  expect(paths).toHaveLength(menuCount);
  await page.locator('#choose-MISSION_ROAD').click();
  await page.waitForFunction(() => (window as any).__MOPZANIA_QA__?.().missionState === 'PLAYING', null, {timeout:60000});
  expect(await page.evaluate(() => (window as any).__MOPZANIA_QA__().audio.musicKey)).toBe('pro-road');
  const count = paths.length;
  await page.keyboard.press('p');
  await page.locator('#pause-home').click();
  await expect(page.locator('#choose-work')).toBeVisible();
  await expect.poll(music).toBe(true);
  expect(paths).toHaveLength(count);
  expect(paths.filter(path => path.endsWith('/go.wav'))).toHaveLength(1);
  expect(paths.some(path => path.endsWith('/countryside.wav'))).toBe(true);
  expect(paths.some(path => /\/(bridge|airport|water)\.mp3$|\/(river|airliner|faucet)\.wav$|\.ogg$/.test(path))).toBe(false);
  expect(new Set(paths).size).toBe(paths.length);
  expect(errors).toEqual([]);
});
