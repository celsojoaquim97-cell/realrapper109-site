import { test, expect } from '@playwright/test';

test('home carrega com H1 da marca', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/REALRAPPER109/);
  await expect(page.locator('h1')).toContainText('REALRAPPER109');
});

test('conteúdo visível sem JavaScript (reveal degrade-safe)', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('text=Protocolo de rua')).toBeVisible();
});

test('menu móvel abre e fecha com Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#menu-toggle').click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-menu')).toBeHidden();
});

test('rota inexistente devolve 404 com página própria', async ({ page }) => {
  const res = await page.goto('/nao-existe');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('não encontrada');
});

test('home não liga para rotas de coleção antigas', async ({ page }) => {
  for (const path of ['/', '/shop', '/sobre']) {
    await page.goto(path);
    expect(await page.locator('a[href^="/colecoes"]').count()).toBe(0);
  }
});

test('site não serve .mov nem favicon.png pesado', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('video')).toHaveAttribute('src', '/videos/filme.mp4');
  expect((await request.get('/favicon.png')).status()).toBe(404);
  expect((await request.get('/videos/filme.mov')).status()).toBe(404);
});
