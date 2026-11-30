import { readFileSync } from 'node:fs';
import { test, expect, expectAccessible } from './fixtures.js';
const tokens = JSON.parse(
  readFileSync('packages/colorado-design-tokens/generated/tokens.json', 'utf8'),
) as Record<string, string>;

test('Color page shows the shipped palette and semantic colors', async ({
  page,
}, testInfo) => {
  await page.goto('/color/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Color', level: 1 }),
  ).toBeVisible();
  for (const name of [
    'Core color ramps',
    'Semantic tokens',
    'Contrast and accessibility',
  ])
    await expect(main.getByRole('heading', { name, level: 2 })).toBeVisible();
  await expect(
    page
      .getByRole('navigation', { name: 'Documentation' })
      .getByRole('link', { name: 'Color', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  for (const group of [
    'blue',
    'plum',
    'red',
    'green',
    'teal',
    'yellow',
    'gray',
  ]) {
    const region = main.getByRole('region', {
      name: `Colorado ${group} colors`,
    });
    const names = Object.keys(tokens)
      .filter(
        (name) =>
          name.startsWith(`color-co-${group}-`) && !name.includes('alpha'),
      )
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (group === 'gray') names.unshift('color-white');
    if (group === 'blue')
      expect(names.slice(0, 4)).toEqual(
        [5, 10, 20, 30].map((shade) => `color-co-blue-${shade}`),
      );
    const rows = region.locator('li');
    await expect(rows).toHaveCount(names.length);
    for (const [index, name] of names.entries()) {
      await expect(rows.nth(index)).toContainText(`--cods-${name}`);
      await expect(rows.nth(index)).toContainText(tokens[name]!);
      const rendered = await rows
        .nth(index)
        .locator('.color-swatch')
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      const expected = tokens[name]!.match(/[\da-f]{2}/gi)!.map((part) =>
        parseInt(part, 16),
      );
      expect(rendered).toBe(`rgb(${expected.join(', ')})`);
    }
  }
  const white = main
    .getByRole('region', { name: 'Colorado gray colors' })
    .locator('li')
    .first();
  await expect(white).toContainText('--cods-color-white');
  await expect(white).toContainText('#ffffff');
  await expect(white.locator('.color-swatch')).toHaveCSS(
    'border-top-style',
    'solid',
  );

  for (const [selector, property, ratio, minimum] of [
    ['.text-contrast', 'color', 15.29, 4.5],
    ['.border-contrast', 'borderTopColor', 6.74, 3],
  ] as const) {
    const contrast = await main.locator(selector).evaluate((el, property) => {
      const styles = getComputedStyle(el);
      const luminance = (color: string) => {
        const [r, g, b] = color.match(/\d+/g)!.map((channel) => {
          const value = Number(channel) / 255;
          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const foreground = luminance(styles[property]);
      const background = luminance(styles.backgroundColor);
      return (
        (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05)
      );
    }, property);
    expect(contrast).toBeGreaterThanOrEqual(minimum);
    expect(contrast).toBeCloseTo(ratio, 2);
  }
  await expectAccessible(page, testInfo, 'main');
  await page.setViewportSize({ width: 320, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
