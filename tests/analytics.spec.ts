import { test, expect } from '@playwright/test';

test('sem IDs reais não há scripts de analytics', async ({ page }) => {
	await page.goto('/');
	const html = await page.content();
	expect(html).not.toContain('googletagmanager');
	expect(html).not.toContain('connect.facebook.net');
	expect(html).not.toContain('fbq(');
});
