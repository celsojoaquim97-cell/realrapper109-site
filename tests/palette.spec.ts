import { test, expect } from '@playwright/test';

test('corpo usa branco da marca #F4F4F0', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(244, 244, 240)');
});

test('texto principal é #111111', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe('rgb(17, 17, 17)');
});

test('kicker da marca usa azul #174C91', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.text-brand-blue')).color)).toBe('rgb(23, 76, 145)');
});
