import { expect, test, type Page } from '@playwright/test';

const pixels = (page: Page) =>
  page
    .locator('[data-globe] canvas')
    .evaluate((el) => (el as HTMLCanvasElement).toDataURL());

test('globo: anima, pausa e retoma pelo teclado', async ({ page }) => {
  await page.goto('/');
  const before = await pixels(page);
  await expect.poll(() => pixels(page)).not.toBe(before);

  await page.getByRole('button', { name: 'pausar o globo' }).press('Enter');
  const paused = await pixels(page);
  await page.waitForTimeout(300);
  expect(await pixels(page)).toBe(paused);

  await page.getByRole('button', { name: 'animar o globo' }).press('Enter');
  await expect.poll(() => pixels(page)).not.toBe(paused);
});

test('globo: fica parado para quem pede menos movimento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'animar o globo' })).toBeVisible();
  await page.waitForTimeout(200);
  const still = await pixels(page);
  await page.waitForTimeout(300);
  expect(await pixels(page)).toBe(still);
});

test('globo: para quando sai da tela', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 300 });
  await page.goto('/');
  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });
  await expect(page.locator('[data-globe] canvas')).not.toBeInViewport();
  await page.waitForTimeout(200);
  const hidden = await pixels(page);
  await page.waitForTimeout(300);
  expect(await pixels(page)).toBe(hidden);
});

test('globo: a abertura não esconde o nome nem os botões', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toBeInViewport();
  await expect(page.locator('main section a').first()).toBeInViewport({ ratio: 1 });
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('globo: mostra a imagem estática', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-globe] img')).toBeVisible();
    await expect(page.locator('[data-globe] canvas')).toBeHidden();
    await expect(page.locator('[data-globe] button')).toBeHidden();
  });
});
