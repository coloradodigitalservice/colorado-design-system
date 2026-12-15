import { test, expect, expectAccessible } from './fixtures.js';

test('fixture navigation exposes named landmarks and current links', async ({
  page,
}, testInfo) => {
  await page.goto(
    '/iframe.html?id=components-side-navigation--all-states&viewMode=story&globals=a11y.manual:!true',
  );
  const navigations = page.locator('#storybook-root .cods-side-navigation');
  await expect(navigations).toHaveCount(2);
  for (const navigation of await navigations.all()) {
    await expect(navigation).toHaveAccessibleName(/.+/);
    await expect(navigation.locator('a[aria-current="page"]')).toHaveCount(1);
  }
  await expectAccessible(page, testInfo, '#storybook-root');
});
