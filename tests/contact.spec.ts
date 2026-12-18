import { test, expect } from '@playwright/test';

test('contacto tem formulário Netlify e contacto por preencher', async ({ page }) => {
  const res = await page.goto('/contacto');
  expect(res?.status()).toBe(200);
  await expect(page.locator('form[name="contacto"]')).toHaveAttribute('data-netlify', 'true');
  await expect(page.locator('body')).toContainText('[POR PREENCHER');
});
