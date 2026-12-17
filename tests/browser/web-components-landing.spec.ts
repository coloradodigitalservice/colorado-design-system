import { test, expect } from './fixtures.js';

test('components directory lists foundations and components in order', async ({
  page,
}) => {
  await page.goto('/components/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Components' }),
  ).toBeVisible();
  const sections = page.getByRole('main').locator('section');
  await expect(sections).toHaveCount(2);
  await expect(sections.nth(0).locator('.usa-card')).toHaveCount(7);
  await expect(sections.nth(0).locator('a.cods-card__link')).toHaveCount(7);
  await expect(
    page.getByRole('main').getByText('Card text', { exact: true }),
  ).toHaveCount(0);
  await expect(sections.nth(1).locator('.usa-card')).toHaveCount(28);
  await expect(sections.nth(0).locator('h3')).toHaveText([
    'Color',
    'Elevation',
    'Focus States',
    'Grids & Spacing',
    'Icons',
    'Radius',
    'Typography',
  ]);
  await expect(sections.nth(1).locator('h3')).toHaveText([
    'Accordion',
    'Breadcrumbs',
    'Button',
    'Checkbox',
    'Combo Box',
    'Default Card',
    'Divider',
    'Footer',
    'Header',
    'Hero',
    'Icon Card',
    'Icon List',
    'Input',
    'In-Page Alert',
    'In-Page Navigation',
    'Language Selector',
    'Link',
    'Modal',
    'Process List',
    'Radio Buttons',
    'Select (Dropdown)',
    'Search',
    'Site Alert',
    'Side Navigation',
    'Tags',
    'Toasts',
    'Videos',
    'Tooltip',
  ]);
  await expect(page.getByRole('main').locator('.usa-card img')).toHaveCount(0);
  await expect(page.getByRole('main').locator('h1')).toHaveCount(1);
  await expect(sections.nth(1).locator('hr.cods-divider')).toHaveCount(1);
  await expect(
    page.getByRole('main').locator('input, select, button'),
  ).toHaveCount(0);
  await expect(page.getByText(/showing \d+ items/i)).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Skip to main content' }),
  ).toHaveAttribute('href', '#main-content');
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: 'Return to top' }),
  ).toHaveAttribute('href', '#top');
  await expect(page.locator('#top')).toHaveCount(1);
  await expect(page.getByRole('main').locator('a a, a button')).toHaveCount(0);
  await expect(
    sections.nth(1).getByRole('link', { name: /Language Selector/ }),
  ).toHaveAttribute('href', '/language-selector/');
  await expect(
    sections.nth(1).getByRole('link', { name: /^Search/ }),
  ).toHaveAttribute('href', '/search/');
  await expect(
    sections.nth(0).getByRole('link', { name: /^Logos/ }),
  ).toHaveCount(0);
  await expect(
    sections.nth(1).getByRole('link', { name: /^Side Navigation/ }),
  ).toHaveAttribute('href', '/side-navigation/');
  await expect(
    sections.nth(1).getByRole('link', { name: /^Default Card\b/ }),
  ).toHaveAttribute('href', '/card-default/');
  await expect(
    sections.nth(1).getByRole('link', { name: /^Icon Card\b/ }),
  ).toHaveAttribute('href', '/card-icon/');
  await expect(
    page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Components' }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(
    sections.nth(1).getByRole('link', { name: /Accordion/ }),
  ).toHaveAttribute('href', '/accordion/');

  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const hero = await page.locator('.cods-hero').boundingBox();
    expect(hero?.x).toBe(0);
    expect(hero?.width).toBe(width);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const cards = sections.nth(0).locator('.usa-card__container');
    const rows = await sections
      .locator('.usa-card__container')
      .evaluateAll((items) =>
        items.map((item) => {
          const { top, height } = item.getBoundingClientRect();
          return { top, height };
        }),
      );
    const heights = new Map<number, number>();
    for (const { top, height } of rows) {
      if (!heights.has(top)) heights.set(top, height);
      expect(height).toBe(heights.get(top));
    }
    const first = await cards.nth(0).boundingBox();
    expect(first?.width).toBeGreaterThan(150);
    if (width === 1440) {
      for (const name of ['Foundations', 'Components']) {
        const heading = page.getByRole('heading', { level: 2, name });
        await expect(heading).toHaveCSS('font-weight', '600');
        const lineHeight = await heading.evaluate((el) =>
          Number.parseFloat(getComputedStyle(el).lineHeight),
        );
        expect(Math.abs(lineHeight - 48)).toBeLessThan(1);
      }

      const fourth = await cards.nth(3).boundingBox();
      const fifth = await cards.nth(4).boundingBox();
      expect(fourth?.y).toBe(first?.y);
      expect(fifth!.y).toBeGreaterThan(first!.y);
      expect(fifth!.y).toBeGreaterThanOrEqual(first!.y + first!.height + 1);
    }
  }
});

test('component documentation pages do not link to Figma designs', async ({
  page,
}) => {
  await page.goto('/components/');
  const componentLinks = await page
    .getByRole('main')
    .locator('section')
    .nth(1)
    .locator('a[href]')
    .evaluateAll((links) =>
      links.map((link) => (link as HTMLAnchorElement).getAttribute('href')!),
    );

  for (const href of componentLinks) {
    await page.goto(href);
    await expect(page.locator('main a[href*="figma.com"]')).toHaveCount(0);
  }
});
