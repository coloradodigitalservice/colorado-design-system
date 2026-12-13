import { readFileSync } from 'node:fs';
import { test, expect, expectAccessible } from './fixtures.js';

const tokens = JSON.parse(
  readFileSync('packages/colorado-design-tokens/generated/tokens.json', 'utf8'),
) as Record<string, string>;

test('Radius page documents and renders the shipped radius tokens', async ({
  page,
}, testInfo) => {
  await page.goto('/radius/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Radius', level: 1 }),
  ).toBeVisible();
  const sections = [
    ['Guidelines', 'guidelines'],
    ['Use the tokens', 'use-the-tokens'],
    ['Radius examples', 'radius-examples'],
  ] as const;
  const toc = page.getByRole('navigation', { name: 'Page sections' });
  await expect(toc).toBeVisible();
  await expect(toc.getByRole('link')).toHaveText(
    sections.map(([name]) => name),
  );
  const articleBox = (await main.getByRole('article').boundingBox())!;
  const tocBox = (await toc.boundingBox())!;
  expect(tocBox.x).toBeGreaterThanOrEqual(articleBox.x + articleBox.width);
  for (const [name, id] of sections) {
    const link = toc.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', `#${id}`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(
      main.getByRole('heading', { name, level: 2 }),
    ).toBeInViewport();
  }
  await expect(
    main.getByRole('heading', { name: 'Figma', level: 3 }),
  ).toBeVisible();
  await expect(
    main.getByText('Choose the radius variable', { exact: false }),
  ).toBeVisible();
  await expect(main.locator('pre')).toContainText('var(--cods-radius-md)');
  const sidebar = page.getByRole('navigation', { name: 'Documentation' });
  await expect(sidebar.getByRole('link', { name: 'Radius' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const examples = main
    .getByRole('list', { name: 'Radius token examples' })
    .locator('li');
  await expect(examples).toHaveCount(5);
  for (const [index, name] of (
    ['none', 'sm', 'md', 'lg', 'full'] as const
  ).entries()) {
    const example = examples.nth(index);
    const value = tokens[`radius-${name}`];
    if (!value) throw new Error(`Missing radius token: ${name}`);
    await expect(example).toContainText(`--cods-radius-${name}`);
    await expect(example).toContainText(value);
    await expect(example).toContainText(
      [
        'alert banners',
        'radio buttons',
        'text inputs',
        'informational cards',
        'status badges',
      ][index]!,
    );
    await expect(example.locator('.radius-example')).toHaveCSS(
      'border-radius',
      value,
    );
  }
  await expectAccessible(page, testInfo, 'main');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await expect(examples.nth(4)).toContainText('--cods-radius-full');
});
