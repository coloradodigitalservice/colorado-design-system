import { test, expect, expectAccessible } from './fixtures.js';

test('About page assembles the planned content and principles', async ({
  page,
}, testInfo) => {
  await page.goto('/about/');
  const main = page.getByRole('main');
  const nav = page
    .getByRole('banner')
    .getByRole('navigation', { name: 'Primary' });
  await expect(nav.getByRole('link')).toHaveText([
    'Getting Started',
    'Components',
    'About',
  ]);
  await expect(
    nav.getByRole('link', { name: 'Getting Started' }),
  ).toHaveAttribute('href', '/getting-started/');
  await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await expect(
    main.getByRole('heading', { name: 'About', level: 1 }),
  ).toBeVisible();
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'Who We Are',
    'Contact Us',
    'Design Principles',
    'Contribute',
    'Policies',
  ]);
  await expect(main.getByRole('separator')).toHaveCount(0);
  await expect(main.getByRole('link', { name: 'Email Us' })).toHaveAttribute(
    'href',
    'mailto:designsystem@state.co.us',
  );
  const community = main.getByRole('link', { name: /Join Community/ });
  await expect(community).toHaveAttribute(
    'href',
    'https://chat.google.com/room/AAQALCYl7ZY?cls=7',
  );
  await expect(community).toHaveAttribute('target', '_blank');
  await expect(community).toHaveAccessibleDescription('Opens in a new tab');
  const service = main.getByRole('link', {
    name: 'Colorado Digital Service',
    exact: true,
  });
  expect(await service.textContent()).toBe('Colorado Digital Service');
  await expect(service.locator('..')).toContainText(
    'Colorado Digital Service, and built',
  );
  for (const [name, href] of [
    [
      'Colorado Digital Service',
      'https://oit.colorado.gov/about-us/programs-initiatives/colorado-digital-service',
    ],
    [
      'State of Colorado Digital Guidelines',
      'https://dcs.colorado.gov/ids/digital-guidelines-and-design-system',
    ],
    [
      'State Branding Guidelines',
      'https://dcs.colorado.gov/ids/state-branding',
    ],
    ['designsystem@state.co.us', 'mailto:designsystem@state.co.us'],
    [
      'contributor setup instructions',
      'https://github.com/coloradodigitalservice/colorado-design-system#contributor-setup',
    ],
    [
      'open issues',
      'https://github.com/coloradodigitalservice/colorado-design-system/issues',
    ],
    [
      'State of Colorado policies',
      'https://oit.colorado.gov/standards-policies-guides',
    ],
    [
      'Github repository',
      'https://github.com/coloradodigitalservice/colorado-design-system/tree/main',
    ],
  ] as const) {
    const link = main.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', href);
    expect(
      await link.evaluate((element) => element.previousSibling?.textContent),
    ).toMatch(/\s$/);
  }
  await expect(
    main.getByText(/abides by the Colorado OIT Open Source Policy/),
  ).toBeVisible();
  await expect(
    main.getByRole('link', { name: /Colorado OIT Open Source Policy/ }),
  ).toHaveCount(0);
  const principles = main
    .locator('#principles')
    .locator('..')
    .locator(':scope > ul > li');
  await expect(principles).toHaveCount(4);
  for (const [index, name] of [
    'Accessible:',
    'Trustworthy:',
    'Empowering:',
    'Adaptable:',
  ].entries())
    await expect(principles.nth(index)).toContainText(name);
  await expect(
    page.getByRole('link', { name: /Return to top/ }),
  ).toHaveAttribute('href', '#top');
  await expectAccessible(page, testInfo, 'main');
  await page.setViewportSize({ width: 320, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
