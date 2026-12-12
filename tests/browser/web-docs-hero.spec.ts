import { readdirSync } from 'node:fs';
import { test, expect, expectAccessible } from './fixtures.js';

const documentationRoutes = [
  '/',
  ...readdirSync('apps/web/src/content/docs')
    .filter((name) => name.endsWith('.md'))
    .map((name) => `/${name.slice(0, -3)}/`),
];

test('documentation pages use the shared Hero and keep one main heading', async ({
  page,
}, testInfo) => {
  for (const route of documentationRoutes) {
    await page.goto(route);
    const main = page.getByRole('main');
    const hero = main.locator(':scope > .cods-hero');
    const heading = hero.getByRole('heading', { level: 1 });
    const breadcrumbs = hero.getByRole('navigation', { name: 'Breadcrumb' });

    await expect(hero).toBeVisible();
    await expect(heading).toBeVisible();
    await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(hero.locator('.cods-hero__intro')).not.toBeEmpty();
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
  await expect(page.locator('.cods-docs-lead')).toHaveCount(0);
  await expectAccessible(page, testInfo, 'main');

  await page.goto('/focus-states/');
  await expect(
    page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Design System Foundations' }),
  ).toHaveAttribute('href', '/components/#foundations');
});
