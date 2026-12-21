import { test, expect } from './fixtures.js';

test('getting started documents installation and both style imports', async ({
  page,
}) => {
  await page.goto('/getting-started/');
  const main = page.locator('main');
  await expect(
    main.getByText(
      /^npm install @colorado-digital-service\/colorado-design-tokens /,
    ),
  ).toHaveText(
    'npm install @colorado-digital-service/colorado-design-tokens @colorado-digital-service/colorado-design-system',
  );
  await expect(main).toContainText('colorado-design-tokens/tokens.css');
  await expect(main).toContainText('colorado-design-system/styles.css');
  const accordion = main.getByRole('link', { name: 'Accordion' }).first();
  expect(
    await accordion.evaluate((link) => (link as HTMLAnchorElement).href),
  ).toBe(new URL('../accordion/', page.url()).href);
});
