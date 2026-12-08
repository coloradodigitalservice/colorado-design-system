import { readFileSync } from 'node:fs';
import { test, expect, expectAccessible } from './fixtures.js';
const tokens = JSON.parse(
  readFileSync('packages/colorado-design-tokens/generated/tokens.json', 'utf8'),
) as Record<string, string>;

test('Typography page documents and renders mobile and desktop token specimens', async ({
  page,
}, testInfo) => {
  await page.goto('/typography/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Typography', level: 1 }),
  ).toBeVisible();
  for (const name of [
    'Optional Museo Slab headings',
    'Top tips',
    'Writing for headings',
    'Writing for accessibility',
    'Type specimens',
  ])
    await expect(main.getByRole('heading', { name, level: 2 })).toBeVisible();
  await expect(
    page
      .getByRole('navigation', { name: 'Documentation' })
      .getByRole('link', { name: 'Typography' }),
  ).toHaveAttribute('aria-current', 'page');
  const samples = main
    .getByRole('list', { name: 'Typography token specimens' })
    .locator('li');
  const names = [
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'body-lg',
    'body',
    'body-sm',
    'code',
  ];
  await expect(samples).toHaveCount(names.length + 8);
  for (const [width, variant] of [
    [320, 'mobile'],
    [1280, 'desktop'],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    for (const [index, name] of names.entries()) {
      const size = tokens[`font-size-${variant}-${name}`];
      const line = tokens[`line-height-${variant}-${name}`];
      if (!size || !line)
        throw new Error(`Missing typography tokens for ${name}`);
      await expect(samples.nth(index).locator('.specimen')).toHaveCSS(
        'font-size',
        size,
      );
      await expect(samples.nth(index).locator('.specimen')).toHaveCSS(
        'line-height',
        line,
      );
    }
  }
  const toc = page.getByRole('navigation', { name: 'Page sections' });
  await expect(toc.getByRole('link')).toHaveText(
    await main.getByRole('heading', { level: 2 }).allTextContents(),
  );
  const lastLink = toc.getByRole('link', { name: 'Type specimens' });
  await lastLink.click();
  await expect(page).toHaveURL(/#type-specimens$/);
  await expect(lastLink).toHaveAttribute('aria-current', 'location');
  for (const [index, width] of ['785px', '570px', '500px'].entries()) {
    const paragraph = samples.nth(index + 6).locator('p');
    await expect(paragraph).toHaveCSS('max-inline-size', width);
    const lines = await paragraph.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects().length;
    });
    expect(lines).toBeGreaterThan(1);
  }
  await expect(
    main.getByRole('link', { name: 'getting started guide', exact: true }),
  ).toHaveCount(3);
  await expect(
    main.getByRole('link', { name: 'Getting started', exact: true }),
  ).toHaveCount(2);
  await expect(
    main.getByRole('button', { name: 'Save details' }),
  ).toBeVisible();
  await expect(
    main.getByText('Contact information', { exact: true }),
  ).toBeVisible();
  await expect(
    main.getByText('Saved a moment ago', { exact: true }),
  ).toBeVisible();
  for (const specimen of await samples.all()) {
    await expect(specimen.locator('.specimen-details')).toHaveText([
      /^Mobile: .+, weight \d+, \d+px size, \d+px line height$/,
      /^Desktop: .+, weight \d+, \d+px size, \d+px line height$/,
    ]);
  }
  await expectAccessible(page, testInfo, 'main');
});
