import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const evidence = 'docs/phases/evidence/phase-04/art-regression';
test.beforeAll(async () => { await mkdir(evidence, { recursive: true }); });
test('menú arcade, escena Phaser y arte independiente en producción', async ({ page }) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  const urls: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname !== '127.0.0.1') throw new Error(`Solicitud externa: ${url.href}`);
    urls.push(url.pathname);
    return route.continue();
  });
  await page.goto('./');
  await expect(page.locator('#ui')).toHaveAttribute('data-screen', 'menu');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350); // Capture after the finite menu entry transition.
  await expect(page.getByRole('button', { name: '¡JUGAR!', exact: true })).toBeVisible();
  await expect(page.getByText(/biblioteca|inventario/i)).toHaveCount(0);
  for (const viewport of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    await page.screenshot({ path: `${evidence}/menu-${viewport.width}x${viewport.height}.png` });
  }
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.getByRole('button', { name: 'CÓMO JUGAR', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goto('./?dev=visual');
  await expect(page.locator('#ui')).toHaveAttribute('data-screen', 'showcase',{timeout:45000});
  await page.screenshot({ path: `${evidence}/mission-hud-1920x1080.png` });
  await page.locator('#game canvas').screenshot({path:`${evidence}/world-no-hud-1920x1080.png`});
  await page.getByRole('button', { name: 'VOLVER AL INICIO', exact: false }).click();
  expect(urls.some(path => /referencias|fondo\.svg|puente_\d|objetos\//.test(path))).toBe(false);
  expect(urls.filter(path => path.endsWith('.webp')).length).toBeGreaterThanOrEqual(10);
  expect(errors).toEqual([]);
});

test('herramientas internas: terreno sin ensamblaje y recursos conservados', async ({ page }) => {
  await page.goto('./?dev=assets');
  await expect(page.locator('#ui')).toHaveAttribute('data-screen', 'dev-assets');
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (let stage = 0; stage <= 0; stage++) {
    await page.getByLabel('Etapa estructural').selectOption(String(stage));
    await page.screenshot({ path: `${evidence}/bridge-stage-${stage}.png` });
  }
  await page.getByRole('button', { name: 'Objetos', exact: true }).click();
  await expect(page.locator('.dev-object-label')).toHaveCount(12);
  await page.screenshot({ path: `${evidence}/collectibles.png` });
  await page.getByRole('button', { name: 'Hormigón', exact: true }).click();
  await page.screenshot({ path: `${evidence}/hormigon-hd.png` });
});
