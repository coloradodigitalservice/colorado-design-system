// Icon List documentation page. The right-to-left state is not on the public
// page; its layout is checked in storybook-icon-list.spec.ts.
import { test, expect, expectAccessible } from './fixtures.js';
import {
  expectIconListLayout,
  expectSupportingText,
} from './icon-list-checks.js';

const preview = (name: string) => `[data-cods-docs-preview-state="${name}"]`;

test('icon list page follows the component page outline', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/icon-list/');
  const main = page.locator('main');
  expect(await main.locator('h2').allTextContents()).toEqual([
    'Component preview',
    'Component code',
    'Component status',
    'Guidance',
    'Specifications',
  ]);
  const subheadings = await main.locator('h3').allTextContents();
  for (const heading of [
    'When to use',
    'Accessibility for icon lists',
    'Elements',
    'Sizes and spacing',
    'Adding icons',
    'Limitations',
  ])
    expect(subheadings).toContain(heading);

  await expect(page.locator('[data-cods-docs-preview-state]')).toHaveCount(2);
  for (const state of ['default', 'long-content']) {
    // List semantics survive the removed markers; icons stay out of the
    // accessibility tree.
    const list = page.locator(preview(state)).getByRole('list');
    await expect(list).toBeVisible();
    await expect(list.getByRole('img')).toHaveCount(0);
  }
  // Preview icons load from the built sprite.
  await expect
    .poll(() =>
      page
        .locator(`${preview('default')} svg use`)
        .first()
        .evaluate((use) => (use as SVGUseElement).getBBox().width),
    )
    .toBeGreaterThan(0);

  const status = page.locator('[data-cods-docs-status]');
  await expect(status).toContainText(
    'Automated accessibility checks (axe) pass for every preview state. Manual accessibility review is reported complete; screen-reader details are needed for the evidence.',
  );
  await expect(status).not.toContainText(/WCAG/);
  await expect(
    status.getByRole('link', { name: 'USWDS 3.14.0 Icon List' }),
  ).toBeVisible();
  // The public page omits localization guidance and the examples catalogue.
  await expect(main).not.toContainText(/right-to-left|localization/i);
  await expect(page.locator('[data-cods-fixture-state]')).toHaveCount(0);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expectAccessible(page, testInfo);
});

test('hero and page navigation cover the icon list sections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/icon-list/');
  const heading = page.locator('main .cods-docs-page-heading');
  await expect(heading.getByRole('heading', { level: 1 })).toHaveText(
    'Icon List',
  );
  await expect(heading.locator('.cods-docs-lead')).toHaveText(
    'Unordered lists with decorative icons that reinforce each item.',
  );
  await expect(page.locator('article .cods-docs-lead')).toHaveCount(0);

  const navigation = page.getByRole('navigation', { name: 'Page sections' });
  const sections = [
    ['Component preview', 'component-preview'],
    ['Component code', 'component-code'],
    ['Component status', 'component-status'],
    ['Guidance', 'guidance'],
    ['Specifications', 'specifications'],
  ] as const;
  await expect(navigation.getByRole('link')).toHaveText(
    sections.map(([name]) => name),
  );
  for (const [name, id] of sections) {
    const link = navigation.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', `#${id}`);
    await expect(page.locator(`section#${id} > h2`)).toHaveText(name);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
  }
});

test('preview icon lists keep their responsive layout', async ({ page }) => {
  await page.goto('/icon-list/');
  await expectIconListLayout(page, [
    page.locator(`${preview('default')} ul`),
    page.locator(`${preview('long-content')} ul`),
  ]);
  await expectSupportingText(
    page.locator(`${preview('long-content')} p`).first(),
  );
});
