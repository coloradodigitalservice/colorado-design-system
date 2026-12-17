import { test, expect, expectAccessible } from './fixtures.js';

test('pointer focus uses the Colorado ring on the logo and navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/about/');
  for (const selector of ['.cods-header__home', '.cods-header__link']) {
    const link = page.locator(`#top ${selector}`).first();
    await link.hover();
    await page.mouse.down();
    // WebKit does not focus links on pointer down on every platform.
    await link.focus();
    await expect(link).toHaveCSS('outline-style', 'solid');
    await expect(link).toHaveCSS('outline-color', 'rgb(23, 59, 179)');
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
});

test('the site header is the Header component on every page', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/about/');
  const banner = page.getByRole('banner');
  await expect(banner).toHaveAttribute('data-cods-header-enhanced', '');
  await expect(
    banner.getByRole('link', { name: 'Colorado Design System home' }),
  ).toBeVisible();
  const nav = banner.getByRole('navigation', { name: 'Primary' });
  await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  await expectAccessible(page, testInfo, 'header');
});

test('the site header drawer opens and closes on narrow screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/header/');
  const banner = page.locator('#top');
  const menu = banner.locator('.cods-header__menu-button');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(
    banner.getByRole('button', { name: 'Close menu' }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
});

test('the documentation preview frame runs its own Header', async ({
  page,
}) => {
  await page.goto('/header/');
  const frame = page.frameLocator(
    'iframe[title="Header preview, narrow screen"]',
  );
  const menu = frame.locator('.cods-header__menu-button');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(
    frame.getByRole('navigation', { name: 'Primary' }).getByRole('link', {
      name: 'News',
    }),
  ).toBeVisible();
});

test('Header search and language controls align in a row and when stacked', async ({
  page,
}) => {
  await page.goto('/header/preview/full/');
  const languages = page.getByRole('button', { name: 'Languages' });
  for (const width of [1280, 840, 375, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const search = (await page.getByRole('searchbox').boundingBox())!;
    const trigger = (await languages.boundingBox())!;
    if (width >= 840) {
      expect(trigger.y).toBeCloseTo(search.y, 0);
      expect(trigger.height).toBeCloseTo(search.height, 0);
    } else {
      expect(trigger.x).toBeCloseTo(search.x, 0);
      await languages.click();
      const panel = (await page
        .locator('[data-cods-language-selector-panel]')
        .boundingBox())!;
      expect(panel.x).toBeGreaterThanOrEqual(0);
      expect(panel.x + panel.width).toBeLessThanOrEqual(width);
      await languages.click();
    }
  }
});

test('the full Header preview does not navigate or submit searches', async ({
  page,
}) => {
  await page.goto('/header/preview/full/');
  const url = page.url();
  await page.getByRole('button', { name: 'Services' }).click();
  await page.getByRole('link', { name: 'Taxes' }).click();
  expect(page.url()).toBe(url);
  await page.getByRole('button', { name: 'Languages' }).click();
  await page.getByRole('link', { name: /Español/ }).click();
  expect(page.url()).toBe(url);
  await page.getByRole('searchbox').fill('permits');
  await page.getByRole('searchbox').press('Enter');
  expect(page.url()).toBe(url);
});

for (const width of [768, 896, 1023, 1024]) {
  test(`submenu hover contrast meets 4.5:1 at ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/header/preview/full/');
    for (const [menu, label] of [
      ['Services', 'Taxes'],
      ['Licenses and permits', 'Building permits'],
      ['Agencies', 'Revenue'],
    ] as const) {
      await page.getByRole('button', { name: menu }).click();
      const link = page.getByRole('link', { name: label, exact: true });
      await link.hover();
      const contrast = await link.evaluate((element) => {
        const luminance = (color: string) => {
          const [r, g, b] = color.match(/\d+/g)!.map((channel) => {
            const value = Number(channel) / 255;
            return value <= 0.04045
              ? value / 12.92
              : ((value + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
        };
        let surface: Element = element;
        while (
          getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)' &&
          surface.parentElement
        )
          surface = surface.parentElement;
        const foreground = luminance(getComputedStyle(element).color);
        const background = luminance(getComputedStyle(surface).backgroundColor);
        return (
          (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05)
        );
      });
      expect(contrast, `${menu}: ${label}`).toBeGreaterThanOrEqual(4.5);
      await expect(link).toHaveCSS('text-decoration-line', 'underline');
      await expectAccessible(page, testInfo, 'header');
    }
  });
}

test('the documentation follows the component page structure', async ({
  page,
}) => {
  await page.goto('/header/');
  const main = page.getByRole('main');
  const heading = main.locator('.cods-docs-page-heading');
  await expect(heading.getByRole('heading', { level: 1 })).toHaveText('Header');
  const intro = heading.locator('.cods-docs-lead');
  await expect(intro).not.toBeEmpty();
  await expect(
    main.getByText(await intro.innerText(), { exact: true }),
  ).toHaveCount(1);

  const sections = [
    ['Component preview', 'component-preview'],
    ['Component code', 'component-code'],
    ['Component status', 'component-status'],
    ['Guidance', 'guidance'],
    ['Specifications', 'specifications'],
    ['Known limitations', 'known-limitations'],
  ] as const;
  const navigation = main.getByRole('navigation', { name: 'Page sections' });
  await expect(navigation.getByRole('link')).toHaveText(
    sections.map(([label]) => label),
  );
  for (const [label, id] of sections) {
    await expect(navigation.getByRole('link', { name: label })).toHaveAttribute(
      'href',
      `#${id}`,
    );
    await expect(
      main.locator(`section#${id}`).getByRole('heading', { name: label }),
    ).toBeVisible();
  }
  const codeLink = navigation.getByRole('link', { name: 'Component code' });
  await codeLink.click();
  await expect(page).toHaveURL(/#component-code$/);
  await expect(codeLink).toHaveAttribute('aria-current', 'location');

  const subheadings = await main.locator('h3').allTextContents();
  for (const heading of [
    'When to use',
    'Writing for headers',
    'Accessibility for headers',
    'Classes',
    'Use your own logo',
  ])
    expect(subheadings).toContain(heading);
  await expect(main.locator('[data-cods-docs-status]')).toContainText(
    'Header maturity is stable',
  );
});
