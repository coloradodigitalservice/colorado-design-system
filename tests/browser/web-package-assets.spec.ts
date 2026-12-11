import { resolve, sep } from 'node:path';
import { test, expect } from './fixtures.js';
import { expectPackageAssets } from './package-assets.js';
import { expectCheckboxAssets } from './checkbox-assets.js';

test('packaged checkbox glyphs preserve their colors on actual state backgrounds', async ({
  page,
}) => {
  await expectCheckboxAssets(page, '/accordion/');
});

test('Astro loads packaged fonts and Phosphor accordion icons', async ({
  page,
}) => {
  await expectPackageAssets(page, '/accordion/', true);
});

test('the documentation site loads both hosted Museo Slab faces', async ({
  page,
}) => {
  const fontRequests: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fontRequests.push(request.url());
  });
  await page.goto('/typography/');
  await expect(
    page.getByRole('main').getByRole('link', { name: 'exljbris', exact: true }),
  ).toHaveAttribute('href', 'https://www.exljbris.com/');
  const heading = page.getByRole('heading', { name: 'Typography', level: 1 });
  await expect(heading).toHaveCSS('font-weight', '500');
  await expect(heading).toHaveCSS('font-family', /Museo Slab.*Roboto Slab/);
  const faces = await page.evaluate(async () => {
    const normal = await document.fonts.load('normal 500 16px "Museo Slab"');
    const italic = await document.fonts.load('italic 500 16px "Museo Slab"');
    return [...normal, ...italic].map(({ style, weight, status }) => ({
      style,
      weight,
      status,
    }));
  });
  expect(faces).toEqual([
    { style: 'normal', weight: '500', status: 'loaded' },
    { style: 'italic', weight: '500', status: 'loaded' },
  ]);
  expect(fontRequests).toContain(
    'https://designsystem.colorado.gov/assets/fonts/museo-slab-500.woff2',
  );
  expect(fontRequests).toContain(
    'https://designsystem.colorado.gov/assets/fonts/museo-slab-500-italic.woff2',
  );
  await page.goto('/hero-preview/');
  await expect(page.getByRole('link', { name: 'exljbris' })).toHaveAttribute(
    'href',
    'https://www.exljbris.com/',
  );
});

test('the static consumer loads bundled Roboto Slab 500 and accepts a consumer-supplied heading font', async ({
  page,
}) => {
  await routeStaticConsumer(page);
  const fontRequests: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fontRequests.push(request.url());
  });
  await page.goto('/__cods_static__/');
  await page.evaluate(() => {
    const prose = document.createElement('div');
    prose.className = 'usa-prose';
    const h1 = document.createElement('h1');
    h1.textContent = 'Consumer heading probe';
    prose.append(h1);
    document.querySelector('main')!.append(prose);
  });
  await page.evaluate(() => document.fonts.ready);
  const heading = page.getByRole('heading', { name: 'Consumer heading probe' });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('font-weight', '500');
  expect(
    await heading.evaluate((element) =>
      getComputedStyle(element)
        .fontFamily.split(',')
        .map((family) => family.trim().replace(/["']/g, '')),
    ),
  ).toEqual([
    'Museo Slab',
    'Roboto Slab',
    'Trebuchet MS',
    'Georgia',
    'Times New Roman',
    'serif',
  ]);
  expect(
    await page.evaluate(async () =>
      (await document.fonts.load('500 16px "Roboto Slab"', 'Heading')).some(
        (face) =>
          /Roboto Slab/.test(face.family) &&
          face.weight === '500' &&
          face.status === 'loaded',
      ),
    ),
  ).toBe(true);
  expect(
    fontRequests.some((url) =>
      new URL(url).pathname.includes('roboto-slab-latin-500-normal'),
    ),
  ).toBe(true);
  expect(fontRequests.some((url) => /museo/i.test(url))).toBe(false);
  expect(
    await page.evaluate(() =>
      Array.from(document.fonts).some((face) => /Museo Slab/.test(face.family)),
    ),
  ).toBe(false);

  // Use the OFL font as a loading probe, not a copy of the proprietary font.
  await page.route('**/consumer-heading.woff2', (route) =>
    route.fulfill({
      path: resolve(
        'packages/colorado-design-system/src/assets/fonts/open-sans/OpenSans-Medium.woff2',
      ),
      contentType: 'font/woff2',
    }),
  );
  await page.addStyleTag({
    content: `@font-face {
      font-family: 'Museo Slab';
      src: url('/consumer-heading.woff2') format('woff2');
      font-style: normal;
      font-weight: 500;
      font-display: swap;
    }`,
  });
  expect(
    await page.evaluate(async () => {
      const faces = await document.fonts.load('500 16px "Museo Slab"');
      return faces.length === 1 && faces[0]!.status === 'loaded';
    }),
  ).toBe(true);
  expect(
    fontRequests.some((url) => url.endsWith('/consumer-heading.woff2')),
  ).toBe(true);
  await expect(heading).toHaveCSS('font-weight', '500');
});

async function routeStaticConsumer(page: import('@playwright/test').Page) {
  const output = resolve('examples/static-html/dist');
  // Serve the actual static consumer under a nested mount in the existing
  // preview. This exercises its relative URLs without another server/port.
  await page.route('**/__cods_static__/**', (route) => {
    const pathname = decodeURIComponent(
      new URL(route.request().url()).pathname,
    );
    const path = resolve(
      output,
      pathname.replace(/^\/__cods_static__\//, '') || 'index.html',
    );
    if (!path.startsWith(output + sep)) return route.fulfill({ status: 403 });
    return route.fulfill({ path });
  });
}

test('static HTML consumer loads fonts and icons relative to its copied stylesheet', async ({
  page,
}) => {
  await routeStaticConsumer(page);
  await expectPackageAssets(page, '/__cods_static__/');
  const cardPhoto = page.locator(
    'img[alt="Colorado mountains reflected in a lake"]',
  );
  await expect(cardPhoto).toHaveJSProperty('complete', true);
  expect(
    await cardPhoto.evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
  const hrefs = await page
    .locator('svg use')
    .evaluateAll((uses) => uses.map((use) => use.getAttribute('href') ?? ''));
  expect(hrefs.length).toBeGreaterThan(0);
  expect(
    hrefs.every((href) =>
      href.startsWith('./assets/selected/icons/sprite.svg#'),
    ),
  ).toBe(true);
  const sprite = await page.evaluate(async () => {
    const response = await fetch('./assets/selected/icons/sprite.svg');
    if (!response.ok)
      throw new Error(`Selected sprite returned ${response.status}`);
    return response.text();
  });
  for (const href of hrefs)
    expect(sprite).toContain(`id="${href.split('#')[1]}"`);
});
