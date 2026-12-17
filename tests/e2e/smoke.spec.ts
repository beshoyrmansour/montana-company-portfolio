import { test, expect } from '@playwright/test';

test.describe('smoke tests (static build)', () => {
  test('carousel keeps one primary heading while changing slides', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en');
    const title = page.locator('h1');
    await expect(title).toHaveCount(1);
    const first = await title.textContent();
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect(title).toHaveCount(1);
    await expect(title).not.toHaveText(first!);
    await page.getByRole('button', { name: 'Previous slide' }).click();
    await expect(title).toHaveText(first!);
  });

  test('German article renders its translated body', async ({ page }) => {
    await page.goto('/de/news/frozen-mango');
    await expect(page.locator('.prose')).toContainText('Die ägyptische Mango hat eine kurze');
  });

  test('AI overview exposes the maintained full-content link', async ({ request }) => {
    const overview = await request.get('/llms.txt');
    expect(overview.status()).toBe(200);
    expect(await overview.text()).toContain('[llms-full.txt](/llms-full.txt)');
    const full = await request.get('/llms-full.txt');
    expect(full.status()).toBe(200);
    expect(await full.text()).toContain('Montana');
  });

  test('root path redirects to a locale based on Accept-Language', async ({ page }) => {
    // Default Playwright Accept-Language is en-US,en — should land on /en.
    const res = await page.goto('/');
    expect(res?.status()).toBe(200);
    await expect(page).toHaveURL(/\/en($|\/)/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      "Egypt's harvest, frozen at its peak.",
    );
  });

  test('root path falls back to default when Accept-Language is unsupported', async ({
    browser,
  }) => {
    // de is now a supported locale; use an unsupported one (Japanese) to test the fallback.
    const ctx = await browser.newContext({ locale: 'ja-JP' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/en($|\/)/);
    await ctx.close();
  });

  test('root path honors French Accept-Language', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'fr-FR' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/fr($|\/)/);
    await ctx.close();
  });

  test('English homepage loads with brand content', async ({ page }) => {
    await page.goto('/en');
    await expect(page).toHaveTitle(/Montana/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      "Egypt's harvest, frozen at its peak.",
    );
    // Stats strip
    await expect(page.getByText('30+').first()).toBeVisible();
    await expect(page.getByText('Years exporting', { exact: true }).first()).toBeVisible();
  });

  test('Arabic homepage loads with RTL', async ({ page }) => {
    await page.goto('/ar');
    // The inline script sets dir; wait for it to run
    await page.waitForFunction(() => document.documentElement.dir === 'rtl');
    const dir = await page.locator('html').getAttribute('dir');
    expect(dir).toBe('rtl');
  });

  test('French homepage loads with French copy', async ({ page }) => {
    await page.goto('/fr');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/récolte|surgel/i);
  });

  test('Catalog index lists all products', async ({ page }) => {
    await page.goto('/en/catalog');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // ProductCard renders h3 for each product
    const cards = page.locator('h3');
    expect(await cards.count()).toBeGreaterThanOrEqual(16);
  });

  test('Product detail page renders Molokhia', async ({ page }) => {
    await page.goto('/en/catalog/molokhia');
    await expect(page.getByRole('heading', { name: 'Molokhia', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: /request product information/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /email us directly/i })).toBeVisible();
  });

  test('Arabic product detail mirrors RTL', async ({ page }) => {
    await page.goto('/ar/catalog/molokhia');
    await page.waitForFunction(() => document.documentElement.dir === 'rtl');
    await expect(page.getByRole('heading', { name: 'ملوخية', level: 1 })).toBeVisible();
  });

  test('News index page renders', async ({ page }) => {
    await page.goto('/en/news');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/the delta/i);
    // Three articles seeded — links to each story (SSR, so present once first is visible)
    const articleLinks = page.locator('a[href^="/en/news/"]');
    await expect(articleLinks.first()).toBeVisible();
    expect(await articleLinks.count()).toBeGreaterThanOrEqual(3);
  });

  test('Contact page has inquiry form with required fields', async ({ page }) => {
    await page.goto('/en/contact');
    // Editorial inquiry form — name/company/email/country inputs + message box
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="country"]')).toBeVisible();
    await expect(page.locator('textarea[name="message"]')).toBeVisible();
    // Reason is chosen via radio-style buttons, not a <select>
    await expect(page.getByRole('button', { name: /new sourcing inquiry/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /send to the export desk/i })).toBeVisible();
  });

  test('Markets page lists regions', async ({ page }) => {
    await page.goto('/en/markets');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/thirty tables/i);
    // Multiple region/section headings (wait for first before counting)
    const regions = page.getByRole('heading', { level: 2 });
    await expect(regions.first()).toBeVisible();
    expect(await regions.count()).toBeGreaterThanOrEqual(4);
  });

  test('Export market page renders', async ({ page }) => {
    await page.goto('/en/export/de');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/export frozen foods to/i);
  });

  test('Sitemap is generated', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain('montanaeg.com');
    expect(xml).toContain('/en/catalog/molokhia');
    expect(xml).toContain('/ar/catalog/molokhia');
  });

  test('Organization JSON-LD on every page', async ({ page }) => {
    await page.goto('/en');
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLd).toContain('"@type":"Organization"');
    expect(jsonLd).toContain('"name":"Montana"');
  });

  test('404 page renders for unknown routes', async ({ request }) => {
    const res = await request.get('/this-route-does-not-exist', { failOnStatusCode: false });
    expect(res.status()).toBe(404);
  });
});
