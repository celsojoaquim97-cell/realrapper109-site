import { test, expect } from '@playwright/test';

test('shop lista todas as peças reais', async ({ page }) => {
  await page.goto('/shop');
  await expect(page.locator('[data-product]')).toHaveCount(7);
});

test('pesquisa filtra por nome', async ({ page }) => {
  await page.goto('/shop');
  await page.locator('input[type="search"]').fill('branca');
  await expect(page.locator('[data-product]:visible')).toHaveCount(3);
});

test('ordenação por preço mantém ordem crescente nos atributos', async ({ page }) => {
  await page.goto('/shop');
  await page.locator('select').selectOption('price-asc');
  const values = await page.locator('[data-product]').evaluateAll(els =>
    els.map(e => Number(e.getAttribute('data-price'))));
  expect([...values].sort((a, b) => a - b)).toEqual(values);
});

test('chip de categoria T-shirts presente', async ({ page }) => {
  await page.goto('/shop');
  await expect(page.getByRole('button', { name: 'T-shirts' })).toBeVisible();
});
