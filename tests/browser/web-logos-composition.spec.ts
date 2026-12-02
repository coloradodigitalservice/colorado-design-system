import { test, expect, expectAccessible } from './fixtures.js';

test('Logos page presents usage guidance and approved asset destinations', async ({
  page,
}, testInfo) => {
  await page.goto('/logos/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Logos', level: 1 }),
  ).toBeVisible();
  const sections = [
    ['Ownership and asset inventory', 'ownership-and-asset-inventory'],
    ['Use the asset', 'use-the-asset'],
    ['State brand guidance', 'state-brand-guidance'],
    ['Accessible use', 'accessible-use'],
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
      main.getByRole('heading', { name, level: 2, exact: true }),
    ).toBeInViewport();
  }
  await expect(
    page
      .getByRole('navigation', { name: 'Documentation' })
      .getByRole('link', { name: 'Logos' }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(
    main.getByRole('article').getByRole('link', { name: 'Icon', exact: true }),
  ).toHaveAttribute('href', /\/icon\/$/);
  await expect(
    main.getByRole('link', { name: /branding guidance/ }),
  ).toHaveAttribute('href', 'https://dcs.colorado.gov/ids/state-branding');
  await expect(
    main.getByRole('link', { name: 'logo specifications' }),
  ).toHaveAttribute(
    'href',
    'https://dcs.colorado.gov/ids/state-branding-guidelines/the-elements',
  );
  await expect(
    main.getByRole('link', { name: 'Download the SVG' }),
  ).toHaveAttribute('download', 'cods-logo.svg');
  await expect(
    main.getByRole('link', { name: 'trademark notice' }),
  ).toHaveAttribute('download', 'NOTICE.md');
  await expectAccessible(page, testInfo, '.cods-docs-grid');
});
