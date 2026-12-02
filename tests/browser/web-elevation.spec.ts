import { readFileSync } from 'node:fs';
import { test, expect, expectAccessible } from './fixtures.js';

const tokens = JSON.parse(
  readFileSync('packages/colorado-design-tokens/generated/tokens.json', 'utf8'),
) as Record<string, string>;

test('Elevation page documents and renders the shipped shadow levels', async ({
  page,
}, testInfo) => {
  await page.goto('/elevation/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Elevation', level: 1 }),
  ).toBeVisible();
  const sections = [
    ['Guidelines', 'guidelines'],
    [
      'Accessibility and dark backgrounds',
      'accessibility-and-dark-backgrounds',
    ],
    ['Use the tokens', 'use-the-tokens'],
    ['Elevation examples', 'elevation-examples'],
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
    page
      .getByRole('navigation', { name: 'Documentation' })
      .getByRole('link', { name: 'Elevation' }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(
    main.getByText('at least 3:1 contrast', { exact: false }),
  ).toBeVisible();
  const examples = main
    .getByRole('list', { name: 'Elevation token examples' })
    .locator('li');
  await expect(examples).toHaveCount(4);
  const recommendedUses = [
    ['flat', 'Backgrounds and inputs'],
    ['low', 'Cards and small buttons'],
    ['mid', 'Tooltips, dropdown menus, and card hover states'],
    ['high', 'Modals, dialogs, and overlays'],
  ] as const;
  for (const [index, [level, use]] of recommendedUses.entries()) {
    const example = examples.nth(index);
    await expect(example).toContainText(`elevation-${level}`);
    for (const dimension of ['x', 'y', 'blur', 'spread']) {
      const value = tokens[`elevation-${level}-${dimension}`];
      if (!value)
        throw new Error(`Missing token: elevation-${level}-${dimension}`);
      await expect(example).toContainText(`${dimension}: ${value}`);
    }
    await expect(example).toContainText(`Recommended use: ${use}`);
    const shadow = await example
      .locator('.elevation-example')
      .evaluate((el) => getComputedStyle(el).boxShadow);
    for (const dimension of ['x', 'y', 'blur', 'spread'])
      expect(shadow).toContain(tokens[`elevation-${level}-${dimension}`]);
  }
  await expectAccessible(page, testInfo, 'main');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(toc).toBeHidden();
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await expect(examples.nth(3)).toContainText('elevation-high');
  await expect(examples.nth(3).locator('.elevation-example')).not.toHaveCSS(
    'border-style',
    'none',
  );
});
