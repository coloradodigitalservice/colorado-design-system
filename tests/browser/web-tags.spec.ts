// Tags documentation page. The page previews the seven colors; long and
// right-to-left labels and the in-context state are covered in
// storybook-tags.spec.ts.
import { test, expect, expectAccessible } from './fixtures.js';

const colors = {
  default: ['rgb(27, 27, 27)', 'rgb(196, 197, 201)'],
  blue: ['rgb(0, 16, 73)', 'rgb(170, 205, 236)'],
  green: ['rgb(7, 49, 22)', 'rgb(180, 209, 184)'],
  red: ['rgb(111, 1, 1)', 'rgb(255, 171, 171)'],
  yellow: ['rgb(27, 27, 27)', 'rgb(255, 236, 135)'],
  plum: ['rgb(60, 6, 42)', 'rgb(218, 195, 211)'],
  teal: ['rgb(26, 50, 63)', 'rgb(174, 206, 212)'],
} as const;

test('tags page follows the outline and previews each token color', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tags/');
  const main = page.locator('main');
  expect(await main.locator('h2').allTextContents()).toEqual([
    'Component preview',
    'Component code',
    'Component status',
    'Guidance',
    'Specifications',
  ]);
  expect(await main.locator('h3').allTextContents()).toEqual([
    'When to use',
    'Accessibility for tags',
    'Colors',
    'Variable settings',
    'Limitations',
  ]);
  await expect(page.locator('[data-cods-docs-preview-state]')).toHaveCount(7);
  for (const [state, [foreground, background]] of Object.entries(colors)) {
    const tag = page.locator(
      `[data-cods-docs-preview-state="${state}"] .cods-tags`,
    );
    await expect(tag).toHaveCSS('color', foreground);
    await expect(tag).toHaveCSS('background-color', background);
  }

  const status = page.locator('[data-cods-docs-status]');
  await expect(status).toContainText('stable');
  await expect(status).toContainText(
    'Manual accessibility checks were completed for all states',
  );
  await expect(
    status.getByRole('link', { name: 'USWDS 3.14.0 Tags' }),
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

test('tags page uses the shared page heading and section navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/tags/');
  const heading = page.locator('main .cods-docs-page-heading');
  await expect(heading.getByRole('heading', { level: 1 })).toHaveText('Tags');
  await expect(heading.locator('.cods-docs-lead')).toHaveText(
    'Draw attention to a short category or status label.',
  );
  await expect(page.locator('.cods-docs-lead')).toHaveCount(1);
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
    await expect(
      navigation.getByRole('link', { name, exact: true }),
    ).toHaveAttribute('href', `#${id}`);
    await expect(page.locator(`section#${id} > h2`)).toHaveText(name);
  }
  await navigation.getByRole('link', { name: 'Guidance' }).click();
  await expect(page).toHaveURL(/#guidance$/);
});
