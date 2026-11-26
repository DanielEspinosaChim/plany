import { expect, test } from '@playwright/test';

// Flujo completo. Requiere instancia de pruebas con datos (npm run emulators + npm run seed)
// y la web corriendo con EXPO_PUBLIC_USE_EMULATOR=true en E2E_BASE_URL.
const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:8083';
const inDays = (n: number) => {
  const d = new Date(Date.now() + n * 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

test.use({ baseURL: BASE });
test.skip(!process.env.E2E_BASE_URL, 'Solo con instancia de pruebas (E2E_BASE_URL)');

test('C007-1 plan → carrito → reserva → admin confirma → llamada', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/login');
  await page.getByLabel('Correo').fill('admin@plany.test');
  await page.getByLabel('Contraseña').fill(process.env.SEED_ADMIN_PASSWORD ?? 'plany-demo-123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL(/\/$/);

  // completar teléfono ya existe en el admin demo; armar plan
  await page.goto('/plan?evento=pedida');
  await page.getByRole('button', { name: /Cenote demo Valladolid/ }).click();
  await page.getByRole('button', { name: /Fotógrafo extra/ }).click();
  await page.getByLabel('Fecha (AAAA-MM-DD)').fill(inDays(20 + Math.floor(Math.random() * 300)));
  await page.getByLabel('Personas').fill('8');
  await expect(page.getByText('$9,200 MXN')).toBeVisible();
  await page.getByRole('button', { name: 'Agregar al carrito' }).click();

  await page.waitForURL(/carrito/);
  await expect(page.getByText(/\$9,200 MXN · anticipo \$2,760 MXN/)).toBeVisible();
  await page.getByRole('button', { name: 'Reservar' }).click();

  await page.waitForURL(/reservas/);
  await expect(page.getByText(/Pendiente de anticipo/)).toBeVisible();

  await page.goto('/admin');
  await expect(page.getByText('Cenote demo Valladolid').first()).toBeVisible();
  await page.getByRole('button', { name: /Anticipo recibido/ }).first().click();
  await page.getByRole('button', { name: 'Confirmadas' }).or(page.getByRole('button', { name: 'Confirmada' })).first().click();
  await expect(page.getByText(/Confirmada/).first()).toBeVisible();

  await page.goto('/cuenta/llamada');
  await page.getByRole('button', { name: /^1[0-8]:00$/ }).first().click();
  await page.getByRole('button', { name: 'Agendar llamada' }).click();
  await expect(page.getByText(/Listo: te llamamos/)).toBeVisible();
});
