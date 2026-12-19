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

const spacingPatterns: Array<{ pattern: RegExp; description: string }> = [
  { pattern: /[^\s]:\[/, description: 'marcador [ imediatamente após dois pontos' },
  { pattern: /\.[[]/, description: 'marcador [ imediatamente após ponto final' },
  { pattern: /\.[A-ZÁÉÍÓÚÃÕÇ]/, description: 'maiúscula imediatamente após ponto final' },
  { pattern: /:[A-ZÁÉÍÓÚÃÕÇ]/, description: 'maiúscula imediatamente após dois pontos' },
];

for (const p of pages) {
  test(`${p.path} mantém espaçamento correto entre elementos inline`, async ({ page }) => {
    await page.goto(p.path);
    const text = await page.locator('body').innerText();
    for (const { pattern, description } of spacingPatterns) {
      expect(text, `${p.path}: ${description}`).not.toMatch(pattern);
    }
  });
}

test('/termos não afirma IVA incluído antes de confirmar', async ({ page }) => {
  await page.goto('/termos');
  const text = await page.locator('body').innerText();
  expect(text).not.toContain('Preços apresentados com IVA:');
  expect(text).toContain('Preços e IVA:');
});
