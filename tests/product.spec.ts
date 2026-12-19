import { test, expect } from '@playwright/test';

test('produto existe com preço real e compra indisponível', async ({ page }) => {
  const res = await page.goto('/produto/camiseta-geometrica-preta');
  expect(res?.status()).toBe(200);
  await expect(page.locator('h1')).toContainText('Camiseta Geométrica Preta');
  await expect(page.locator('body')).toContainText('€ 109');
  await expect(page.getByRole('button', { name: /adicionar/i })).toBeDisabled();
});

test('dados por preencher nunca aparecem como finais', async ({ page }) => {
  await page.goto('/produto/camiseta-geometrica-preta');
  await expect(page.locator('body')).toContainText('[POR PREENCHER');
});

test('todos os produtos têm rota própria', async ({ request }) => {
  for (const h of ['camiseta-geometrica-preta', 'camiseta-geometrica-branca', 'editorial-preto-e-branco']) {
    expect((await request.get(`/produto/${h}`)).status()).toBe(200);
  }
});
