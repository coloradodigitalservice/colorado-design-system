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
  const sections = [
    ['Contrast and accessibility', 'contrast-and-accessibility'],
    ['Core color ramps', 'core-color-ramps'],
    ['Semantic tokens', 'semantic-tokens'],
  ] as const;
  const toc = page.getByRole('navigation', { name: 'Page sections' });
  await expect(toc.getByRole('link')).toHaveText(
    sections.map(([name]) => name),
  );
  const tocBox = (await toc.boundingBox())!;
  const articleBox = (await main.getByRole('article').boundingBox())!;
  expect(tocBox.x).toBeGreaterThanOrEqual(articleBox.x + articleBox.width);
  for (const [name, id] of sections) {
    const link = toc.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', `#${id}`);
    await expect(main.locator(`section#${id} > h2`)).toHaveText(name);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(link).toHaveAttribute('aria-current', 'location');
  }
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
    const names = Object.keys(tokens).filter(
      (name) =>
        name.startsWith(`color-co-${group}-`) && !name.includes('alpha'),
    );
    if (group === 'gray') names.unshift('color-white');
    const rows = region.locator('li');
    await expect(rows).toHaveCount(names.length);
    const displayedNames = await rows.locator('code').allTextContents();
    for (const name of names) {
      const index = displayedNames.indexOf(`--cods-${name}`);
      expect(index).toBeGreaterThanOrEqual(0);
      const row = rows.nth(index);
      await expect(row).toContainText(tokens[name]!);
      const rendered = await row
        .locator('.color-swatch')
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      const expected = tokens[name]!.match(/[\da-f]{2}/gi)!.map((part) =>
        parseInt(part, 16),
      );
      expect(rendered).toBe(`rgb(${expected.join(', ')})`);
    }
    if (group === 'blue')
      expect(displayedNames.slice(0, 4)).toEqual(
        [5, 10, 20, 30].map((shade) => `--cods-color-co-blue-${shade}`),
      );
    const expectedSixtyVariants = [
      `--cods-color-co-${group}-60v`,
      `--cods-color-co-${group}-60-brand`,
    ].filter((name) => tokens[name.replace(/^--cods-/, '')] !== undefined);
    expect(
      displayedNames.filter((name) => expectedSixtyVariants.includes(name)),
    ).toEqual(expectedSixtyVariants);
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
  await expect(toc).toBeHidden();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
