import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { goTo, openDemo } from './navigation';

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations.map(issue => ({ rule: issue.id, elements: issue.nodes.map(node => node.target) }))).toEqual([]);
}

test('landing page, dark dashboard and family form pass automated accessibility checks', async ({ page }, info) => {
  await page.goto('/');
  await audit(page);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await page.getByRole('button', { name: 'Explore the demo' }).first().click();
  await page.getByRole('heading', { name: 'Outdoor air quality' }).waitFor();
  await audit(page);
  await goTo(page, info, 'Family profile');
  await page.getByRole('heading', { name: 'Personalized Family Profile' }).waitFor();
  await audit(page);
});

test('keyboard users can navigate the workspace and recover focus', async ({ page }, info) => {
  await openDemo(page);
  if (info.project.name === 'mobile') {
    const opener = page.getByRole('button', { name: 'Open menu' });
    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Close menu', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await page.getByRole('button', { name: 'Air dashboard', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'AI assistant', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Ask about your family’s air quality' })).toBeVisible();
});
