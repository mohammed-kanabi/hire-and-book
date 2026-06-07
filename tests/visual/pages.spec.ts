import { test, expect } from '@playwright/test';

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'login', path: '/login' },
];

for (const page of PAGES) {
  test(`${page.name} layout snapshot`, async ({ page: browser }, testInfo) => {
    await browser.goto(page.path, { waitUntil: 'networkidle' });
    // Wait for fonts/images so snapshots are stable.
    await browser.evaluate(() => document.fonts?.ready);
    await browser.waitForTimeout(300);

    // No horizontal scroll regression at any breakpoint.
    const overflow = await browser.evaluate(() => {
      const doc = document.documentElement;
      return doc.scrollWidth - doc.clientWidth;
    });
    expect(overflow, 'page should not overflow horizontally').toBeLessThanOrEqual(1);

    await expect(browser).toHaveScreenshot(`${page.name}-${testInfo.project.name}.png`, {
      fullPage: true,
    });
  });
}