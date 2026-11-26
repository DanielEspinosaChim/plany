import { expect, test } from '@playwright/test';

// Requiere `npm run emulators` + `npm run seed` y .env apuntando al emulador.
test('C003-2 catálogo: lista, filtra y abre detalle', async ({ page }) => {
  await page.goto('/lugares');
  await expect(page.getByText('Cenote demo Homún')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Valladolid' }).click();
  await expect(page.getByText('Cenote demo Valladolid')).toBeVisible();
  await expect(page.getByText('Cenote demo Homún')).toHaveCount(0);
  await page.getByText('Cenote demo Valladolid').click();
  await expect(page.getByText('+$1,500 MXN').or(page.getByText('$1,500 MXN'))).toBeVisible();
});

test('C003-3 experiencias muestran precio desde', async ({ page }) => {
  await page.goto('/experiencias?evento=pedida');
  await expect(page.getByText('Desde $3,000 MXN')).toBeVisible({ timeout: 30_000 });
});

test('C002-5 sin sesión /cuenta/perfil redirige a login y vuelve tras entrar como admin', async ({ page }) => {
  await page.goto('/cuenta/perfil');
  await expect(page.getByText('Inicia sesión')).toBeVisible({ timeout: 30_000 });
  await page.getByLabel('Correo').fill('admin@plany.test');
  await page.getByLabel('Contraseña').fill(process.env.SEED_ADMIN_PASSWORD ?? 'plany-demo-123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Perfil')).toBeVisible({ timeout: 30_000 });
  await page.goto('/admin');
  await expect(page.getByText('Administración')).toBeVisible({ timeout: 30_000 });
});
