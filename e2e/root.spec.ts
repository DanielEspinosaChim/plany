import { expect, test } from '@playwright/test';

test('C001-1 la raíz web muestra "Plany" sin errores de consola', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await expect(page.getByText('Plany', { exact: true }).first()).toBeVisible();
  await expect(page).toHaveTitle(/Plany/);
  expect(errors).toEqual([]);
});
