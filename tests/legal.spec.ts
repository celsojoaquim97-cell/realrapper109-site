import { test, expect } from '@playwright/test';

const pages = [
  { path: '/envios-e-devolucoes', h1: 'Envios e Devoluções' },
  { path: '/privacidade', h1: 'Privacidade' },
  { path: '/cookies', h1: 'Cookies' },
  { path: '/termos', h1: 'Termos' },
  { path: '/devolucoes', h1: 'Devoluções' },
];

for (const p of pages) {
  test(`${p.path} existe e mantém campos por preencher`, async ({ page }) => {
    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText(p.h1);
    await expect(page.locator('body')).toContainText('[POR PREENCHER');
  });
}
