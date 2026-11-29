import { expect, type Page, type TestInfo } from '@playwright/test';

export async function openDemo(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore the demo' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Air dashboard');
}

export async function goTo(page: Page, info: TestInfo, name: string) {
  if (info.project.name === 'mobile') await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('navigation', { name: 'Dashboard navigation' }).getByRole('button', { name }).click();
}
