import { expect, test } from '@playwright/test';
import { openDemo, goTo } from './navigation';

test('demo displays labeled AQI, forecast, and accessible hourly values', async ({ page }) => {
  await openDemo(page);
  await expect(page.getByText('Simulated New Delhi demo data', { exact: false })).toBeVisible();
  await expect(page.getByRole('strong').filter({ hasText: '168' })).toBeVisible();
  await page.getByRole('button', { name: 'Forecast' }).click();
  await page.getByText('View hourly values').click();
  await expect(page.getByRole('columnheader', { name: 'US AQI' })).toBeVisible();
});

test('assistant responds and routine reflects the updated demo profile', async ({ page }, info) => {
  await openDemo(page);
  await goTo(page, info, 'AI assistant');
  await page.getByRole('button', { name: 'When should I open my windows?' }).click();
  await expect(page.getByRole('log').getByText(/Limit outdoor-air infiltration/).last()).toBeVisible();
  await goTo(page, info, 'Family profile');
  await page.getByLabel('Air purifier', { exact: true }).check();
  await page.getByRole('button', { name: 'Save family profile' }).click();
  await expect(page.getByRole('status')).toHaveText('Family profile saved.');
  await goTo(page, info, 'Daily routine');
  await expect(page.getByRole('heading', { name: /Run and maintain your purifier/ })).toBeVisible();
});

test('impact estimates change with trips and alternate electricity scenarios', async ({ page }, info) => {
  await openDemo(page);
  await goTo(page, info, 'Impact calculator');
  await page.getByLabel('Trips per month').fill('20');
  await expect(page.getByText('14.40', { exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Alternative' }).selectOption({ label: 'Reduce electricity use' });
  await expect(page.getByText('4.00', { exact: true }).first()).toBeVisible();
});

test('indoor progress and alert threshold persist when switching views', async ({ page }, info) => {
  await openDemo(page);
  await goTo(page, info, 'Indoor air lab');
  await page.getByRole('checkbox', { name: /Cooking smoke/ }).check();
  await expect(page.getByText('1 of 6 completed')).toBeVisible();
  await goTo(page, info, 'Alert center');
  await page.getByLabel('Alert at US AQI').fill('250');
  await expect(page.getByText('US AQI 168 is below your threshold.')).toBeVisible();
  await goTo(page, info, 'Indoor air lab');
  await expect(page.getByRole('checkbox', { name: /Cooking smoke/ })).toBeChecked();
});

test('scenario preset updates household and CADR calculator computes ventilation metrics', async ({ page }, info) => {
  await openDemo(page);
  await goTo(page, info, 'Family profile');
  await page.getByRole('button', { name: /Coastal Urban Commuter/ }).click();
  await expect(page.getByText('Applied preset: Coastal Urban Commuter')).toBeVisible();
  await goTo(page, info, 'Indoor air lab');
  await expect(page.getByText('Room Air Purifier & CADR Sizing Lab')).toBeVisible();
  await expect(page.getByText('252 m³/h')).toBeVisible();
});

test('live API failure offers retry and a clearly labeled demo', async ({ page }) => {
  await page.route('**/api/environment?*', route => route.fulfill({ status: 502 }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Get started' }).first().click();
  await expect(page.getByText(/Environmental data is unavailable/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Refresh' })).toBeEnabled();
  await page.getByRole('button', { name: 'Try demo' }).click();
  await expect(page.getByText(/Demo mode uses simulated/)).toBeVisible();
});

test('missing live readings remain unavailable across household tools', async ({ page }, info) => {
  await page.route('**/api/environment?*', route => route.fulfill({ status: 503 }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Get started' }).first().click();
  await expect(page.getByText(/Environmental data is unavailable/)).toBeVisible();
  await goTo(page, info, 'Indoor air lab');
  await expect(page.getByText('Check outdoor air conditions before opening windows.')).toBeVisible();
  await goTo(page, info, 'Alert center');
  await expect(page.getByText('Current weather data is unavailable.')).toBeVisible();
  await expect(page.getByRole('list').getByText('Unavailable', { exact: true })).toHaveCount(4);
  await goTo(page, info, 'Community impact');
  await expect(page.getByText('0 of 6', { exact: true })).toBeVisible();
  await expect(page.getByText(/Illustrative community goal/)).toHaveCount(0);
});

test('city search lets households select a location and indoor height adjusts CADR metrics', async ({ page }, info) => {
  await page.route('**/api/environment?*', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        mode: 'model',
        timezone: 'Europe/London',
        referenceTime: 0,
        air: { time: 0, values: { us_aqi: 42, pm2_5: 10, pm10: 18, carbon_monoxide: 200, nitrogen_dioxide: 15, ozone: 30 } },
        weather: { time: 0, values: { temperature_2m: 12, relative_humidity_2m: 70, wind_speed_10m: 14, weather_code: 2 } },
        series: [{ time: 0, aqi: 42 }, { time: 3600000, aqi: 40 }],
      }),
    })
  );
  await page.route('**/api/locations?*', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        { id: 1, name: 'London, England, United Kingdom', lat: 51.5085, lon: -0.1257, country: 'United Kingdom', admin1: 'England' },
      ]),
    })
  );

  await page.goto('/');
  await page.getByRole('button', { name: 'Get started' }).first().click();
  await goTo(page, info, 'Family profile');
  await page.getByLabel('Search city name').fill('London');
  await page.getByRole('button', { name: 'Search City' }).click();
  await page.getByRole('region', { name: 'Matching cities' }).getByRole('button', { name: 'London, England, United Kingdom' }).click();
  await page.getByRole('button', { name: 'Save family profile' }).click();
  await expect(page.getByRole('status')).toHaveText('Family profile saved.');

  await goTo(page, info, 'Indoor air lab');
  const heightField = page.getByLabel('Ceiling Height (meters)');
  await heightField.fill('4');
  await expect(page.getByText('360 m³/h')).toBeVisible();
  await expect(page.getByText('4.7 Air Changes/Hr')).toBeVisible();
});
