import { test, expect } from '@playwright/test';

test('home tem mensagem principal e SHOP NOW para a loja', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('NOT MADE TO BLEND IN');
  const shopNow = page.getByRole('link', { name: /shop now/i });
  await expect(shopNow).toBeVisible();
  expect(await shopNow.getAttribute('href')).toBe('/shop');
});

test('home mostra produtos em destaque com preço', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-featured-product]')).toHaveCount(4);
  await expect(page.locator('[data-featured-product]').first()).toContainText('€ 109');
});

test('newsletter tem formulário', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('form[name="newsletter"]')).toHaveAttribute('data-netlify', 'true');
});

test('header e footer apontam às páginas novas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header').getByRole('link', { name: 'Shop' })).toBeVisible();
  await expect(page.locator('footer').getByRole('link', { name: 'Envios e Devoluções' })).toBeVisible();
  await expect(page.locator('footer').getByRole('link', { name: 'Contacto' })).toBeVisible();
});

test('sobre tem as secções da marca', async ({ page }) => {
  await page.goto('/sobre');
  for (const s of ['Filosofia', 'Processo criativo', 'Cultura urbana']) {
    await expect(page.locator('body')).toContainText(s);
  }
});
