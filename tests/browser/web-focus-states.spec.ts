import { test, expect, expectAccessible } from './fixtures.js';

test('Focus States page demonstrates focus across different controls', async ({
  page,
  browserName,
}, testInfo) => {
  await page.goto('/focus-states/');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Focus States', level: 1 }),
  ).toBeVisible();
  const sections = [
    ['When to use it', 'when-to-use-it'],
    ['Focus styles', 'focus-styles'],
    ['Try it', 'try-it'],
  ] as const;
  const toc = page.getByRole('navigation', { name: 'Page sections' });
  await expect(toc.getByRole('link')).toHaveText(
    sections.map(([name]) => name),
  );
  const articleBox = (await main.getByRole('article').boundingBox())!;
  const tocBox = (await toc.boundingBox())!;
  expect(tocBox.x).toBeGreaterThanOrEqual(articleBox.x + articleBox.width);
  await expect(
    toc.getByRole('link', { name: 'When to use it' }),
  ).toHaveAttribute('aria-current', 'location');
  for (const [name, id] of sections) {
    const link = toc.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', `#${id}`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(
      main.getByRole('heading', { name, level: 2 }),
    ).toBeInViewport();
  }
  await expect(toc.getByRole('link', { name: 'Try it' })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect(
    page
      .getByRole('navigation', { name: 'Documentation' })
      .getByRole('link', { name: 'Focus States' }),
  ).toHaveAttribute('aria-current', 'page');
  const button = main.getByRole('button', { name: 'Example button' });
  const examples = [
    main.getByRole('link', { name: 'getting started guide' }),
    main.getByRole('textbox', { name: 'Example text input' }),
    main
      .getByRole('navigation', { name: 'Example breadcrumb' })
      .getByRole('link'),
  ];
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  const shiftTab = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
  await button.focus();
  for (const control of examples) {
    await page.keyboard.press(tab);
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS('outline-style', 'solid');
  }
  for (const control of [examples[1]!, examples[0]!, button]) {
    await page.keyboard.press(shiftTab);
    await expect(control).toBeFocused();
  }
  await expect(button).toHaveCSS('outline-style', 'solid');
  await expect(button).toHaveCSS('outline-width', '4px');
  await expect(button).toHaveCSS('outline-offset', '2px');
  const contrast = await button.evaluate((el) => {
    const color = getComputedStyle(el)
      .outlineColor.match(/\d+/g)
      ?.slice(0, 3)
      .map(Number);
    if (!color || color.length !== 3) throw new Error('Missing outline color');
    const linear = color.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
    return (
      1.05 /
      (0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]! + 0.05)
    );
  });
  expect(contrast).toBeGreaterThanOrEqual(3);
  await expectAccessible(page, testInfo, 'main');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(toc).toBeHidden();
  await page.emulateMedia({ forcedColors: 'active' });
  await button.focus();
  await expect(button).toHaveCSS('outline-style', 'solid');
  for (const control of examples) {
    await page.keyboard.press(tab);
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS('outline-style', 'solid');
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const unclipped = await button.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const parent = el.parentElement!.getBoundingClientRect();
    return (
      rect.left - parent.left >= 6 &&
      parent.right - rect.right >= 6 &&
      rect.top - parent.top >= 6 &&
      parent.bottom - rect.bottom >= 6
    );
  });
  expect(unclipped).toBe(true);
});
