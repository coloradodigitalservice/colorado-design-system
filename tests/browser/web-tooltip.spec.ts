import { expect, expectAccessible, test } from './fixtures.js';

test('tooltip documentation renders working examples and canonical markup', async ({
  page,
}, testInfo) => {
  await page.goto('/tooltip/');
  const heading = page.locator('main .cods-docs-page-heading');
  await expect(
    heading.getByRole('heading', { name: 'Tooltip', exact: true, level: 1 }),
  ).toBeVisible();
  const intro = heading.locator('.cods-docs-lead');
  await expect(intro).toContainText('Keep essential information visible');
  await expect(page.getByRole('article')).not.toContainText(
    await intro.innerText(),
  );
  await expect(page.locator('article .cods-docs-lead')).toHaveCount(0);
  const sections = [
    ['Component preview', 'component-preview'],
    ['Component code', 'component-code'],
    ['Component status', 'component-status'],
    ['Guidance', 'guidance'],
    ['Specifications', 'specifications'],
  ] as const;
  const toc = page.getByRole('navigation', { name: 'Page sections' });
  await expect(toc.getByRole('link')).toHaveText(
    sections.map(([name]) => name),
  );
  for (const [name, id] of sections) {
    const link = toc.getByRole('link', { name, exact: true });
    await expect(link).toHaveAttribute('href', `#${id}`);
    await expect(page.locator(`section#${id} > h2`)).toHaveText(name);
  }
  await toc.getByRole('link', { name: 'Guidance' }).click();
  await expect(page).toHaveURL(/#guidance$/);
  await expect(page.locator('[data-cods-docs-preview-state]')).toHaveCount(5);
  await expect(page.locator('[data-cods-docs-preview-code]')).toBeVisible();
  const status = page.locator('[data-cods-docs-status]');
  await expect(status).toContainText('Tooltip maturity is stable');
  await expect(status).toContainText(
    'manual accessibility review are complete',
  );
  const trigger = page
    .locator('[data-cods-docs-preview-state="left"]')
    .getByRole('button', { name: 'Left' });
  await trigger.focus();
  await expect(trigger.locator('..').locator('[role="tooltip"]')).toBeVisible();
  await expectAccessible(page, testInfo, 'main');
});
