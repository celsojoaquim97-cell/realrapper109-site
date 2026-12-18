import { test, expect } from '@playwright/test';

test('home tem canonical e Open Graph', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://realrapper109.netlify.app/');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /REALRAPPER109/);
});

test('documento em pt-PT', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
});

test('robots.txt aponta o sitemap', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain('Sitemap: https://realrapper109.netlify.app/sitemap-index.xml');
});
