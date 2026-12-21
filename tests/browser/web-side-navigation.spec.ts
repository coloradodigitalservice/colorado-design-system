import { test, expect, expectAccessible } from './fixtures.js';

test('desktop sidebar fits its column and distinguishes current, hover, and pressed links', async ({
  page,
}) => {
  await page.goto('/accordion/');
  const sidebar = page.getByRole('navigation', { name: 'Documentation' });
  const list = sidebar.locator('ul:visible');
  const current = sidebar.getByRole('link', { name: 'Accordion', exact: true });
  const link = sidebar.getByRole('link', { name: 'Breadcrumbs', exact: true });

  expect((await list.boundingBox())!.width).toBe(
    (await sidebar.boundingBox())!.width,
  );
  await expect(list).not.toHaveCSS('box-shadow', 'none');
  await expect(link.locator('..')).toHaveCSS('border-top-width', '0px');
  await expect(current).toHaveCSS('font-weight', '600');
  const resting = await link.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  await expect(current).not.toHaveCSS('background-color', resting);
  await link.hover();
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  const hovered = await link.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  expect(hovered).not.toBe(resting);
  await page.mouse.down();
  try {
    await expect(link).not.toHaveCSS('background-color', hovered);
  } finally {
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
});

test('side navigation preview has a current link and supports keyboard navigation', async ({
  page,
  browserName,
}, testInfo) => {
  await page.goto('/side-navigation/');
  await expect(page.locator('[data-cods-docs-status]')).toContainText(
    'Side Navigation maturity is stable.',
  );
  const sidebar = page.getByRole('navigation', { name: 'Documentation' });
  await expect(
    sidebar.getByRole('link', { name: 'Side Navigation', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  const example = page.locator('[data-cods-docs-preview-state="default"] nav');
  const url = page.url();
  for (const link of await page
    .locator('[data-cods-docs-preview] nav a')
    .all()) {
    await expect(link).toHaveAttribute('href', /^#/);
    await link.click();
    expect(page.url()).toBe(url);
  }
  await expect(
    example.getByRole('link', { name: 'Apply for assistance' }),
  ).toHaveAttribute('aria-current', 'page');
  await example.getByRole('link', { name: 'Services', exact: true }).focus();
  await page.keyboard.press(
    browserName === 'webkit' && process.platform === 'darwin'
      ? 'Alt+Tab'
      : 'Tab',
  );
  await expect(
    example.getByRole('link', { name: 'Apply for assistance' }),
  ).toBeFocused();
  await expect(
    example.getByRole('link', { name: 'Apply for assistance' }),
  ).toHaveCSS('outline-style', 'solid');
  await expectAccessible(page, testInfo, '[data-cods-docs-preview]');
  await page.setViewportSize({ width: 320, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test('getting started has no documentation sidebar', async ({ page }) => {
  await page.goto('/getting-started/');
  await expect(
    page.getByRole('navigation', { name: 'Documentation' }),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Getting Started' }),
  ).toHaveAttribute('aria-current', 'page');
});

test('accordion guidance reflects the Figma usage threshold', async ({
  page,
}) => {
  await page.goto('/accordion/');
  await expect(page.getByText(/three or fewer sections/i)).toBeVisible();
  await expect(
    page.getByText(
      /compare information from multiple sections simultaneously/i,
    ),
  ).toBeVisible();
});
