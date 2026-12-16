import { test, expect, expectAccessible } from './fixtures.js';

test('Button and Checkbox section links cover every section in order', async ({
  page,
}) => {
  for (const path of ['/button/', '/checkbox/']) {
    await page.goto(path);
    const links = page
      .getByRole('navigation', { name: 'Page sections' })
      .getByRole('link');
    await expect(links).toHaveText(
      await page.locator('main h2').allTextContents(),
    );
  }
});

test('foundation and component pages show their own navigation and section links', async ({
  page,
}, testInfo) => {
  await page.goto('/typography/');
  const sidebar = page.getByRole('navigation', { name: 'Documentation' });
  const sidebarMenu = sidebar.locator('details:visible');
  await expect(sidebar.locator('summary:visible')).toHaveCount(0);
  await expect(
    sidebar.getByRole('link', { name: 'Typography' }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(sidebar.getByRole('link', { name: 'Accordion' })).toHaveCount(0);
  await expect(sidebar.getByRole('link', { name: 'Logos' })).toHaveCount(0);
  await expect(
    page.getByRole('navigation', { name: 'Page sections' }).getByRole('link', {
      name: 'Type specimens',
    }),
  ).toHaveAttribute('href', '#type-specimens');

  await page.goto('/accordion/');
  await expect(sidebar.locator('summary:visible')).toHaveCount(0);
  await expect(
    sidebar.getByRole('link', { name: 'Accordion' }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(
    sidebar.getByRole('link', { name: 'Side Navigation' }),
  ).toHaveAttribute('href', '/side-navigation/');
  await expectAccessible(page, testInfo, '.cods-docs-nav');
  await expect(sidebar.getByRole('link', { name: 'Typography' })).toHaveCount(
    0,
  );
  const toc = page.getByRole('navigation', { name: 'Page sections' });
  const sections = [
    ['Component preview', 'component-preview'],
    ['Component code', 'component-code'],
    ['Component status', 'component-status'],
    ['Guidance', 'guidance'],
    ['Specifications', 'specifications'],
  ] as const;
  await expect(toc.getByRole('link')).toHaveText(
    sections.map(([name]) => name),
  );
  for (const [name, id] of sections) {
    const link = toc.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', `#${id}`);
    await expect(page.locator(`section#${id} > h2`)).toHaveText(name);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(link).toHaveAttribute('aria-current', 'location');
  }
  await page.locator('#component-status').evaluate((section) => {
    section.scrollIntoView();
  });
  await expect(toc.locator('[aria-current="location"]')).toHaveText(
    'Component status',
  );
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(sidebarMenu).not.toHaveAttribute('open', '');
  await sidebarMenu.getByText('Components', { exact: true }).click();
  await expect(sidebar.getByRole('link', { name: 'Accordion' })).toBeVisible();
  await expectAccessible(page, testInfo, '.cods-docs-nav');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test('page sections move from hidden on phones to above the article on tablets to its right on desktop', async ({
  page,
}) => {
  await page.goto('/accordion/');
  const toc = page.locator('.cods-docs-toc');
  const article = page.getByRole('article');
  await page.setViewportSize({ width: 639, height: 800 });
  await expect(toc).toBeHidden();
  for (const width of [640, 768, 1023]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(toc).toBeVisible();
    const tocBox = (await toc.boundingBox())!;
    const articleBox = (await article.boundingBox())!;
    expect(tocBox.y + tocBox.height, `width ${width}`).toBeLessThanOrEqual(
      articleBox.y,
    );
  }
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/color/');
  await expect(toc).toBeVisible();
  const tocBox = (await toc.boundingBox())!;
  const articleBox = (await article.boundingBox())!;
  const sidebarBox = (await page
    .getByRole('navigation', { name: 'Documentation' })
    .boundingBox())!;
  expect(sidebarBox.x + sidebarBox.width).toBeLessThan(articleBox.x);
  expect(articleBox.x + articleBox.width).toBeLessThan(tocBox.x);
  expect(tocBox.y).toBeLessThan(articleBox.y + articleBox.height);
  expect(tocBox.y + tocBox.height).toBeGreaterThan(articleBox.y);
});

test('desktop sidebar and in-page links work without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();
  // The fixture provides built-file routing only for its own page.
  const { routeBuiltFiles } = await import('./built-files.js');
  if (process.env.CODS_BUILT_FILES === '1') await routeBuiltFiles(page, 'web');
  await page.goto('http://127.0.0.1:4321/accordion/');
  const sidebar = page.getByRole('navigation', { name: 'Documentation' });
  await expect(
    sidebar.getByRole('link', { name: 'Accordion', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await page
    .getByRole('navigation', { name: 'Page sections' })
    .getByRole('link', { name: 'Guidance' })
    .click();
  await expect(page).toHaveURL(/#guidance$/);
  await expect(page.locator('h2#guidance')).toBeVisible();
  await page.setViewportSize({ width: 320, height: 720 });
  const mobileMenu = sidebar.locator('details:visible');
  await expect(mobileMenu).not.toHaveAttribute('open', '');
  await mobileMenu.getByText('Components', { exact: true }).click();
  await expect(
    sidebar.getByRole('link', { name: 'Accordion', exact: true }),
  ).toBeVisible();
  await context.close();
});

test('mobile sidebar does not shift the article when scripts load', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let releaseScripts: () => void = () => {};
  const scriptsReady = new Promise<void>((resolve) => {
    releaseScripts = resolve;
  });
  await page.route('**/*.js', async (route) => {
    await scriptsReady;
    await route.fallback();
  });

  await page.goto('/accordion/', { waitUntil: 'commit' });
  try {
    await page.locator('main h1').waitFor({ state: 'attached' });
    await page.waitForFunction(() =>
      [
        ...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
      ].every((link) => link.sheet),
    );
    const sidebar = page.getByRole('navigation', { name: 'Documentation' });
    const article = page.getByRole('article');
    await expect(sidebar.locator('details:visible')).not.toHaveAttribute(
      'open',
      '',
    );
    const before =
      (await article.boundingBox())!.y - (await sidebar.boundingBox())!.y;
    releaseScripts();
    await page.waitForLoadState('load');
    const after =
      (await article.boundingBox())!.y - (await sidebar.boundingBox())!.y;
    expect(Math.abs(after - before)).toBeLessThan(1);
  } finally {
    releaseScripts();
  }
});

test('the navigation documentation initializes both examples and page links', async ({
  page,
}) => {
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (
      message.type() === 'warning' &&
      message.text().includes('cods-in-page-navigation')
    )
      warnings.push(message.text());
  });
  await page.goto('/in-page-navigation/');
  const toc = page.getByRole('navigation', { name: 'Page sections' });
  await expect(toc.locator('a[aria-current="location"]')).toHaveCount(1);
  expect(warnings).toEqual([]);
});

test('component pages initialize all in-page targets without warnings', async ({
  page,
}) => {
  const { readdirSync } = await import('node:fs');
  const pages = readdirSync('apps/web/src/content/docs')
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.slice(0, -3))
    .filter(
      (name) =>
        !['getting-started', 'icon', 'logos', 'typography'].includes(name),
    );
  for (const slug of pages) {
    const warnings: string[] = [];
    const capture = (message: import('@playwright/test').ConsoleMessage) => {
      if (
        message.type() === 'warning' &&
        message.text().includes('cods-in-page-navigation')
      )
        warnings.push(message.text());
    };
    page.on('console', capture);
    await page.goto(`/${slug}/`);
    const toc = page.getByRole('navigation', { name: 'Page sections' });
    if (await toc.count()) {
      await expect(toc.locator('a[aria-current="location"]')).toHaveCount(1);
      const targets = await toc.locator('a').evaluateAll((links) =>
        links.map((link) => {
          const target = document.getElementById(
            decodeURIComponent((link as HTMLAnchorElement).hash.slice(1)),
          );
          return target?.tagName;
        }),
      );
      expect(
        targets.every((tag) => tag === 'SECTION'),
        slug,
      ).toBe(true);
    }
    expect(warnings, slug).toEqual([]);
    page.off('console', capture);
  }
});
