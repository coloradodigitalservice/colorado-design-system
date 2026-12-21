import { test as base, expect } from '@playwright/test';
import type { Page, TestInfo } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { resolve } from 'node:path';
import { routeBuiltFiles } from './built-files.js';

export const test = base.extend<{ consoleErrors: void }>({
  consoleErrors: [
    async ({ page }, use, testInfo) => {
      // Avoid network dependencies and proprietary font copies in browser tests.
      await page.route(
        /^https:\/\/designsystem\.colorado\.gov\/assets\/fonts\/museo-slab-500(?:-italic)?\.woff2$/,
        (route) =>
          route.fulfill({
            path: resolve(
              'packages/colorado-design-system/src/assets/fonts/open-sans',
              route.request().url().includes('-italic')
                ? 'OpenSans-MediumItalic.woff2'
                : 'OpenSans-Medium.woff2',
            ),
            contentType: 'font/woff2',
            headers: { 'access-control-allow-origin': '*' },
          }),
      );
      await page.route(
        'https://cdn.amplitude.com/script/c3a711fa83058e3b55c01b4ce798fa00.js',
        (route) =>
          route.fulfill({
            contentType: 'application/javascript',
            body: `
              window.sessionReplay = { plugin: () => ({}) };
              window.amplitude = { add: () => {}, init: () => {} };
            `,
          }),
      );
      await page.route('https://player.vimeo.com/video/**', (route) =>
        route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><title>Mock video player</title><p>Mock video player</p>',
        }),
      );
      if (process.env.CODS_BUILT_FILES === '1')
        await routeBuiltFiles(
          page,
          testInfo.project.name === 'storybook' ? 'storybook' : 'web',
        );
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await use();
      if (errors.length) {
        await testInfo.attach('browser-errors', {
          body: errors.join('\n'),
          contentType: 'text/plain',
        });
      }
      expect(errors, 'Browser console errors and uncaught exceptions').toEqual(
        [],
      );
    },
    { auto: true },
  ],
});

export { expect };

export async function expectAccessible(
  page: Page,
  testInfo: TestInfo,
  include?: string,
) {
  const builder = new AxeBuilder({ page }).withTags([
    'wcag2a',
    'wcag2aa',
    'wcag21aa',
    'wcag22aa',
  ]);
  if (include) builder.include(include);
  const results = await builder.analyze();
  await testInfo.attach('axe-results', {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });
  const violations = results.violations.map((violation) => ({
    rule: violation.id,
    impact: violation.impact,
    help: violation.help,
    helpUrl: violation.helpUrl,
    nodes: violation.nodes.map((node) => ({
      target: node.target,
      failureSummary: node.failureSummary,
    })),
  }));
  expect(violations, `Accessibility violations at ${page.url()}`).toEqual([]);
}
