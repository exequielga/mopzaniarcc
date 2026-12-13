import {TEST_BASE_URL,TEST_ORIGIN} from './helpers/test-server.mjs';
import { test, expect } from '@playwright/test';

const progress = {version:2, record:6500, bestCombo:15, completed:['MISSION_BRIDGE','MISSION_AIRPORT'], badges:['bridge','airport','explorer','combo'], records:{'MISSION_BRIDGE.explorador':0,'MISSION_BRIDGE.constructor':5000,'MISSION_BRIDGE.experto':6500}};

test('Pasaporte: muestra logros guardados, nueve medallas y no modifica el progreso', async ({ page }) => {
  // Fixture de lectura: no simula ni afirma una victoria real.
  await page.addInitScript(value => localStorage.setItem('mopzania.progress.qa.v2', JSON.stringify(value)), progress);
  await page.goto('./?qa=1');
  const open = page.locator('#menu-passport');
  await expect(open).toBeVisible();
  await open.focus(); await page.keyboard.press('Enter');
  const dialog = page.locator('.passport-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.passport-work')).toHaveCount(4);
  await expect(dialog.locator('.passport-medal')).toHaveCount(9);
  await expect(dialog.locator('.passport-work.is-earned')).toHaveCount(2);
  await expect(dialog.locator('.passport-guardian')).toHaveClass(/is-pending/);
  await expect(dialog.locator('[data-work="MISSION_BRIDGE"] [data-level="explorador"] dd')).toHaveText('0');
  await expect(dialog.locator('[data-work="MISSION_BRIDGE"] [data-level="experto"] dd')).toHaveText('6.500');
  await expect(dialog.locator('[data-work="MISSION_WATER"] [data-level="constructor"] dd')).toHaveText('—');
  await dialog.locator('#passport-difficulty').selectOption('experto');
  await expect(dialog.locator('.selected-level')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')!))).toEqual(progress);
  await page.locator('#choose-work').click();
  await page.locator('#selection-passport').click();
  await expect(dialog).toBeVisible();
  await dialog.locator('#passport-close').click();
  await expect(dialog).toHaveCount(0);
});

test('Pasaporte: acceso táctil en pantalla pequeña y lanzamiento con dificultad seleccionada', async ({ browser }) => {
  test.setTimeout(120000);
  const context = await browser.newContext({ hasTouch: true, viewport: {width:667,height:375}, storageState:{cookies:[],origins:[{origin:TEST_ORIGIN,localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]} });
  try {
    const page = await context.newPage();
    await page.goto(TEST_BASE_URL+'?qa=1');
    await page.locator('#menu-passport').tap();
    const dialog = page.locator('.passport-dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 2)).toBe(true);
    await dialog.locator('#passport-difficulty').selectOption('explorador');
    await dialog.locator('[data-play="MISSION_BRIDGE"]').tap();
    await expect(dialog).toHaveCount(0);
    await page.waitForFunction(() => typeof (window as any).__MOPZANIA_QA__ === 'function', { }, { timeout: 90000 });
    const state = await page.evaluate(() => (window as any).__MOPZANIA_QA__());
    expect(state.missionId).toBe('MISSION_BRIDGE');
    expect(state.difficulty).toBe('explorador');
  } finally { await context.close(); }
});
