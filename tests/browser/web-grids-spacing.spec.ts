import { readFileSync } from 'node:fs';
import { routeBuiltFiles } from './built-files.js';
import { test, expect, expectAccessible } from './fixtures.js';
const tokens = JSON.parse(
  readFileSync('packages/colorado-design-tokens/generated/tokens.json', 'utf8'),
) as Record<string, string>;

test('Grids and Spacing documents shipped tokens and reflows in order', async ({
  page,
}, testInfo) => {
  await page.goto('/grids-spacing/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Grids & Spacing', level: 1 }),
  ).toBeVisible();
  await expect(page.locator('a[href*="figma.com"]')).toHaveCount(0);
  const sections = [
    ['Spacing scale', 'spacing-scale'],
    ['Responsive grids', 'responsive-grids'],
    ['Examples', 'examples'],
  ] as const;
  for (const [heading] of sections)
    await expect(
      main.getByRole('heading', { name: heading, level: 2 }),
    ).toBeVisible();
  const toc = page.locator('.cods-docs-toc');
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
      .getByRole('link', { name: 'Grids & Spacing' }),
  ).toHaveAttribute('aria-current', 'page');
  const examples = main
    .getByRole('list', { name: 'Spacing token examples' })
    .locator('li');
  const names = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'];
  await expect(examples).toHaveCount(names.length);
  for (const [index, name] of names.entries()) {
    const value = tokens[`space-${name}`];
    if (!value) throw new Error(`Missing space-${name}`);
    await expect(examples.nth(index)).toContainText(value);
    await expect(examples.nth(index).locator('.spacing-swatch')).toHaveCSS(
      'width',
      value,
    );
  }
  const items = main
    .getByRole('list', { name: 'Responsive grid example' })
    .locator('li');
  await expect(items).toHaveText(['First item', 'Second item', 'Third item']);
  await main.getByText('View and copy grid HTML').click();
  const exampleCode = main
    .getByRole('region', { name: 'Responsive grid HTML' })
    .locator('code');
  await expect(exampleCode).toBeVisible();
  const markupMatches = await main
    .getByRole('list', { name: 'Responsive grid example' })
    .evaluate(
      (element, markup) => {
        const template = document.createElement('template');
        template.innerHTML = markup;
        return element.isEqualNode(template.content.firstElementChild);
      },
      await exampleCode.innerText(),
    );
  expect(markupMatches).toBe(true);
  await expectAccessible(page, testInfo, 'main');
  for (const [width, columns] of [
    [320, 1],
    [375, 1],
    [639, 1],
    [640, 2],
    [768, 2],
    [1023, 2],
    [1024, 3],
    [1280, 3],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    if (width < 640) await expect(toc).toBeHidden();
    else await expect(toc).toBeVisible();
    const halfGutter = width < 640 ? '8px' : '16px';
    await expect(items.first()).toHaveCSS('padding-left', halfGutter);
    await expect(items.first()).toHaveCSS('padding-right', halfGutter);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const positions = await items.evaluateAll((nodes) =>
      nodes.map((node) => {
        const r = node.getBoundingClientRect();
        return { x: r.x, y: r.y };
      }),
    );
    expect(positions.filter(({ y }) => y === positions[0]!.y)).toHaveLength(
      columns,
    );
    expect(
      positions.every(
        (position, i) =>
          i === 0 ||
          position.y > positions[i - 1]!.y ||
          (position.y === positions[i - 1]!.y &&
            position.x > positions[i - 1]!.x),
      ),
    ).toBe(true);
  }
});

test('Grids and Spacing section links work without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1280, height: 800 },
  });
  try {
    const page = await context.newPage();
    if (process.env.CODS_BUILT_FILES === '1')
      await routeBuiltFiles(page, 'web');
    await page.goto('http://127.0.0.1:4321/grids-spacing/');
    const toc = page.getByRole('navigation', { name: 'Page sections' });
    await toc.getByRole('link', { name: 'Responsive grids' }).click();
    await expect(page).toHaveURL(/#responsive-grids$/);
    await expect(page.locator('h2#responsive-grids')).toBeInViewport();
  } finally {
    await context.close();
  }
});
