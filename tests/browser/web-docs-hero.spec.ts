import { readdirSync } from 'node:fs';
import { test, expect, expectAccessible } from './fixtures.js';

const documentationRoutes = readdirSync('apps/web/src/content/docs')
  .filter((name) => name.endsWith('.md'))
  .filter((name) => !['logos.md', 'getting-started.md'].includes(name))
  .map((name) => `/${name.slice(0, -3)}/`);

test('documentation pages use a plain heading and breadcrumbs instead of a page Hero', async ({
  page,
}, testInfo) => {
  for (const route of documentationRoutes) {
    await page.goto(route);
    const main = page.getByRole('main');
    const hero = main.locator(':scope > .cods-hero');
    const content = main.locator('.cods-docs-page-content');
    const heading = content.getByRole('heading', { level: 1 });
    const breadcrumbs = main.locator(
      ':scope > .cods-docs-container > .cods-breadcrumbs',
    );

    await expect(hero).toHaveCount(0);
    await expect(heading).toBeVisible();
    await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(content.locator('.cods-docs-lead')).not.toBeEmpty();
    await expect(breadcrumbs.locator('[aria-current="page"]')).toHaveText(
      (await heading.textContent()) ?? '',
    );
    await expect(
      page.getByRole('link', { name: 'Skip to main content' }),
    ).toHaveAttribute('href', '#main-content');
    await expect(main).toHaveAttribute('id', 'main-content');
  }

  await page.goto('/accordion/');
  await expect(
    page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Components' }),
  ).toHaveAttribute('href', '/components/');
  const trail = page.getByRole('navigation', {
    name: 'Breadcrumb',
    exact: true,
  });
  await expect(trail.getByRole('link', { name: 'Home' })).toHaveAttribute(
    'href',
    '/',
  );
  const heading = page.getByRole('heading', { level: 1, name: 'Accordion' });
  expect((await trail.boundingBox())!.y).toBeLessThan(
    (await heading.boundingBox())!.y,
  );
  await expect(page.locator('.cods-docs-lead')).toHaveCSS('font-size', '22px');
  await expectAccessible(page, testInfo, 'main');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(
    trail.getByRole('link', { name: 'Previous level: Components' }),
  ).toBeVisible();
  await expect(page.locator('.cods-docs-lead')).toHaveCSS('font-size', '24px');
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto('/focus-states/');
  await expect(
    page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Design System Foundations' }),
  ).toHaveAttribute('href', '/components/#foundations');
});

test('the four top-level pages keep their page Heroes', async ({ page }) => {
  for (const route of ['/', '/getting-started/', '/components/', '/about/']) {
    await page.goto(route);
    await expect(page.locator('main > .cods-hero h1')).toBeVisible();
    await expect(page.locator('.cods-docs-page-heading')).toHaveCount(0);
  }
});
