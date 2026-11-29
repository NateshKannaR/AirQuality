import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { goTo, openDemo } from './navigation';

async function audit(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations.map(issue => ({ rule: issue.id, elements: issue.nodes.map(node => node.target) }))).toEqual([]);
}

async function switchTheme(page: Page, info: TestInfo, name: 'dark' | 'light') {
  const targetLabel = name === 'dark' ? 'Switch to dark mode' : 'Switch to light mode';
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('button', { name: targetLabel }).click();
    await page.getByRole('button', { name: 'Close menu', exact: true }).click();
  } else {
    await page.getByRole('button', { name: targetLabel }).click();
  }
}

test('landing page and all workspace views pass automated accessibility checks in light and dark modes', async ({ page }, info) => {
  test.setTimeout(90000);
  await page.goto('/');
  await audit(page);

  // Switch to dark mode on landing page and audit
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await audit(page);

  // Switch back to light mode and enter demo
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await page.getByRole('button', { name: 'Explore the demo' }).first().click();
  await page.getByRole('heading', { name: 'Outdoor air quality' }).waitFor();
  await audit(page);

  const views = [
    'AI assistant',
    'Daily routine',
    'Indoor air lab',
    'Mobility planner',
    'Community impact',
    'Alert center',
    'Impact calculator',
    'Family profile',
  ];

  for (const view of views) {
    await goTo(page, info, view);
    await audit(page);
  }

  // Also audit all views in dark mode
  await switchTheme(page, info, 'dark');
  await audit(page);
  for (const view of views) {
    await goTo(page, info, view);
    await audit(page);
  }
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
