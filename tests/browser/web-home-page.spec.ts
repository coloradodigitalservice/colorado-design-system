import { test, expect, expectAccessible } from './fixtures.js';

test('Home page assembles the planned sections and live site image cards', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', {
      name: 'Colorado Design System',
      level: 1,
    }),
  ).toBeVisible();
  await expect(
    main.getByRole('navigation', { name: 'Breadcrumb' }),
  ).toHaveCount(0);
  await expect(main.locator('.cods-hero__intro')).toContainText(
    'The Colorado Design System is an ecosystem of tools',
  );
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'Sites Built with Colorado Design System',
    'Getting Started',
  ]);
  const cards = main.locator('.cods-card');
  await expect(cards).toHaveCount(3);
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const card of await cards.all())
    expect((await card.boundingBox())!.width).toBeGreaterThan(250);
  for (const [index, title, href] of [
    [0, 'Colorado Department of Revenue', 'https://cdor.colorado.gov/'],
    [1, 'Colorado Tax Division', 'https://tax.colorado.gov/'],
    [2, 'Colorado DMV', 'https://dmv.colorado.gov/'],
  ] as const) {
    const card = cards.nth(index);
    await expect(card.getByRole('heading', { name: title })).toBeVisible();
    await expect(card.locator('.cods-card__body')).toHaveCount(0);
    await expect(card.getByRole('link')).toHaveAttribute('href', href);
    const screenshot = card.locator('img');
    await expect(screenshot).toHaveAttribute('alt', '');
    await screenshot.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  const nav = page
    .getByRole('banner')
    .getByRole('navigation', { name: 'Primary' });
  await expect(nav.getByRole('link')).toHaveText([
    'Getting Started',
    'Components',
    'About',
  ]);
  await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
    'href',
    '/about/',
  );

  await expect(
    main.getByRole('heading', { name: 'For Developers' }),
  ).toBeVisible();
  await expect(
    main.getByRole('heading', { name: 'For Designers' }),
  ).toBeVisible();
  await expect(
    main.getByRole('link', { name: 'Getting Started guide' }),
  ).toHaveAttribute('href', '/getting-started/');
  const publicFigmaKit =
    'https://www.figma.com/community/file/1687304309858971294/colorado-design-system';
  await expect(
    main.getByRole('link', { name: 'Colorado Design System in Figma' }),
  ).toHaveAttribute('href', publicFigmaKit);
  await expect(main.getByRole('link', { name: /Figma Kit/ })).toHaveAttribute(
    'href',
    publicFigmaKit,
  );
  for (const link of await main.locator('a[href]').all()) {
    const { href, target, rel } = await link.evaluate(
      (anchor: HTMLAnchorElement) => ({
        href: anchor.getAttribute('href')!,
        target: anchor.getAttribute('target'),
        rel: anchor.rel,
      }),
    );
    const internal =
      href.startsWith('/') ||
      href.startsWith('#') ||
      new URL(href, page.url()).hostname === 'designsystem.colorado.gov';
    if (internal) {
      expect(target).toBeNull();
    } else {
      expect(target).toBe('_blank');
      expect(rel.split(/\s+/)).toEqual(
        expect.arrayContaining(['noopener', 'noreferrer']),
      );
    }
  }
  await expect(
    main.getByRole('link', { name: 'GitHub', exact: true }),
  ).toHaveAttribute(
    'href',
    'https://github.com/coloradodigitalservice/colorado-design-system',
  );
  await expect(
    page.getByRole('link', { name: 'Skip to main content' }),
  ).toHaveAttribute('href', '#main-content');
  await expect(
    page.getByRole('link', { name: /Return to top/ }),
  ).toHaveAttribute('href', '#top');
  await expectAccessible(page, testInfo, 'main');
  await page.setViewportSize({ width: 320, height: 800 });
  const cardLinks = cards.getByRole('link');
  for (let index = 1; index < 3; index++) {
    const previous = (await cardLinks.nth(index - 1).boundingBox())!;
    const current = (await cardLinks.nth(index).boundingBox())!;
    expect(current.y - (previous.y + previous.height)).toBeGreaterThanOrEqual(
      24,
    );
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
