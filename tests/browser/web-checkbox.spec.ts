import { test, expect, expectAccessible } from './fixtures.js';
import { routeBuiltFiles } from './built-files.js';
import { expectCheckboxAssets } from './checkbox-assets.js';

test.beforeEach(async ({ page }) => {
  await page.goto('/checkbox/');
});

test('checkbox page follows the component page outline', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const main = page.locator('main');
  expect(await main.locator('h2').allTextContents()).toEqual([
    'Component preview',
    'Component code',
    'Component status',
    'Guidance',
    'Specifications',
  ]);
  const subheadings = await main.locator('h3').allTextContents();
  for (const heading of [
    'When to use',
    'Writing for checkboxes',
    'Accessibility for checkboxes',
    'Variants and elements',
    'Setting the indeterminate state',
    'Validation',
    'Variable settings',
    'Limitations',
  ])
    expect(subheadings).toContain(heading);

  const states = [
    'default',
    'checked',
    'indeterminate',
    'disabled',
    'disabled-checked',
    'error',
    'grouped',
    'card',
    'card-checked',
    'card-indeterminate',
    'card-disabled',
    'card-disabled-checked',
  ];
  const figures = page.locator('[data-cods-docs-preview-state]');
  expect(
    await figures.evaluateAll((items) =>
      items.map((item) => item.getAttribute('data-cods-docs-preview-state')),
    ),
  ).toEqual(states);
  await expect(page.locator('[data-cods-docs-preview-code]')).toContainText(
    'cods-checkbox--card',
  );

  const status = page.locator('[data-cods-docs-status]');
  await expect(status).toContainText('Checkbox maturity is stable');
  await expect(status).toContainText(
    'Manual accessibility checks were completed',
  );
  await expect(
    status.getByRole('link', { name: 'USWDS 3.14.0 Checkbox' }),
  ).toBeVisible();
  await expect(
    status.getByRole('link', { name: 'Accessibility evidence' }),
  ).toHaveAttribute(
    'href',
    /\/checkbox\/accessibility\/checkbox\.evidence\.md$/,
  );
  // The public page omits localization guidance and the examples catalogue.
  await expect(main).not.toContainText(/right-to-left|localization/i);
  await expect(page.locator('[data-cods-fixture-state]')).toHaveCount(0);

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expectAccessible(page, testInfo);
});

test('native label, keyboard, disabled, group, validation, and mixed semantics', async ({
  page,
  browserName,
}, testInfo) => {
  const input = page.locator('#checkbox-default');
  await page.locator('label[for="checkbox-default"]').click();
  await expect(input).toBeChecked();
  await input.focus();
  await page.keyboard.press('Space');
  await expect(input).not.toBeChecked();
  await expect(input).toBeFocused();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('#checkbox-checked')).toBeFocused();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('#checkbox-indeterminate')).toBeFocused();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('#checkbox-error')).toBeFocused();
  await expect(page.locator('#checkbox-disabled')).toBeDisabled();
  await expect(page.locator('#checkbox-disabled-checked')).toBeDisabled();
  await expect(page.locator('#checkbox-disabled-checked')).toBeChecked();
  await expect(
    page.getByRole('group', { name: 'How should we contact you?' }),
  ).toContainText('Postal mail');
  await expect(page.locator('#checkbox-error')).toHaveAccessibleDescription(
    'Error: Agree to the terms before continuing.',
  );
  await expect(page.locator('#checkbox-error')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  const mixed = page.locator('#checkbox-indeterminate');
  await expect(mixed).toHaveJSProperty('indeterminate', true);
  await mixed.focus();
  await page.keyboard.press('Space');
  await expect(mixed).toHaveJSProperty('indeterminate', false);
  await expectAccessible(page, testInfo);
});

test('checking the example clears its error and keeps its hint', async ({
  page,
}) => {
  await expect(
    page
      .locator('.cods-docs-lead')
      .getByRole('link', { name: 'Radio Buttons' }),
  ).toHaveAttribute('href', '../radio/');
  const input = page.locator('#checkbox-error');
  await input.evaluate((element) => {
    const hint = document.createElement('p');
    hint.id = 'checkbox-test-hint';
    hint.textContent = 'Read the terms first.';
    element.after(hint);
    element.setAttribute(
      'aria-describedby',
      'checkbox-test-hint checkbox-error-message',
    );
  });
  await page.getByText('I agree to the terms', { exact: true }).click();
  await expect(input).toBeChecked();
  await expect(input).not.toHaveAttribute('aria-invalid');
  await expect(input).toHaveAccessibleDescription('Read the terms first.');
  await expect(page.locator('#checkbox-error-message')).toBeHidden();
});

test('focus, token defaults, and reduced motion', async ({ page }) => {
  const input = page.locator('#checkbox-default');
  await input.focus();
  await page.keyboard.press('Space');
  const label = page.locator('label[for="checkbox-default"]');
  const visual = await label.evaluate((el) => {
    const text = getComputedStyle(el);
    const box = getComputedStyle(el, '::before');
    return {
      size: text.fontSize,
      weight: text.fontWeight,
      height: text.lineHeight,
      outline: box.outlineStyle,
      width: box.outlineWidth,
      image: box.backgroundImage,
    };
  });
  expect(visual).toMatchObject({
    size: '16px',
    weight: '400',
    height: '24px',
    outline: 'solid',
    width: '2px',
  });
  expect(visual.image).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(
    await label.evaluate(
      (el) => getComputedStyle(el, '::before').animationName,
    ),
  ).toBe('none');
});

test('forced colors uses visible native checked, mixed, and disabled controls', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const input = page.locator('#checkbox-default');
  await input.focus();
  await page.keyboard.press('Space');
  await expect(input).toBeChecked();
  await expect(input).toBeInViewport();
  const style = await input.evaluate((el) => {
    const control = getComputedStyle(el);
    const decoration = getComputedStyle(el.nextElementSibling!, '::before');
    const box = el.getBoundingClientRect();
    return {
      appearance: control.appearance,
      position: control.position,
      outline: control.outlineStyle,
      outlineWidth: control.outlineWidth,
      width: box.width,
      height: box.height,
      decoration: decoration.display,
    };
  });
  expect(style).toMatchObject({
    appearance: 'auto',
    position: 'static',
    outline: 'solid',
    outlineWidth: '4px',
    width: 16,
    height: 16,
    decoration: 'none',
  });
  const mixed = page.locator('#checkbox-indeterminate');
  await expect(mixed).toBeChecked({ indeterminate: true });
  await mixed.scrollIntoViewIfNeeded();
  await expect(mixed).toBeInViewport();
  await mixed.focus();
  await page.keyboard.press('Space');
  await expect(mixed).not.toBeChecked({ indeterminate: true });
  const disabled = page.locator('#checkbox-disabled-checked');
  await disabled.scrollIntoViewIfNeeded();
  await expect(disabled).toBeInViewport();
  await expect(disabled).toBeDisabled();
  await expect(disabled).toBeChecked();
  const cardMixed = page.locator('#checkbox-card-indeterminate');
  await expect(cardMixed).toBeChecked({ indeterminate: true });
  await cardMixed.scrollIntoViewIfNeeded();
  await expect(cardMixed).toBeInViewport();
  await expect(page.locator('#checkbox-card-disabled-checked')).toBeDisabled();
  await page.locator('label[for="checkbox-default"]').click();
  await expect(input).not.toBeChecked();
});

for (const withoutStyles of [false, true]) {
  test(`works without JavaScript${withoutStyles ? ' or CSS' : ''}`, async ({
    browser,
  }) => {
    // Separate contexts avoid Firefox restoring checked state on reload.
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await context.newPage();
      if (process.env.CODS_BUILT_FILES === '1')
        await routeBuiltFiles(page, 'web');
      if (withoutStyles) await page.route('**/*.css', (route) => route.abort());
      await page.goto('http://127.0.0.1:4321/checkbox/');
      const input = page.locator('#checkbox-default');
      if (withoutStyles) await expect(input).toBeVisible();
      await expect(input).not.toBeChecked();
      await page.locator('label[for="checkbox-default"]').click();
      await expect(input).toBeChecked();
      await expect(page.locator('#checkbox-indeterminate')).not.toBeChecked({
        indeterminate: true,
      });
    } finally {
      await context.close();
    }
  });
}

test('shared Phosphor checked and mixed glyphs contrast on selected and disabled surfaces', async ({
  page,
}) => {
  await expectCheckboxAssets(page, '/checkbox/', 'none', { cods: true });
});

test('Figma control geometry, label gap and card selection remain native', async ({
  page,
}) => {
  const label = page.locator('label[for=checkbox-default]');
  await expect(label).toHaveCSS('padding-inline-start', '36px');
  const control = await label.evaluate((el) => {
    const style = getComputedStyle(el, '::before');
    return {
      width: style.width,
      border: style.borderWidth,
      radius: style.borderRadius,
      inset: style.marginInlineStart,
    };
  });
  expect(control).toEqual({
    width: '20px',
    border: '2px',
    radius: '2px',
    inset: '8px',
  });
  await page.keyboard.press('Tab');
  await page.locator('#checkbox-default').focus();
  expect(
    await label.evaluate((el) => getComputedStyle(el, '::before').boxShadow),
  ).toBe(
    'rgb(255, 255, 255) 0px 0px 0px 2px, rgb(23, 59, 179) 0px 0px 0px 4px',
  );
  const card = page.locator('label[for=checkbox-card]');
  await expect(card).toHaveCSS('padding-block-start', '12px');
  await expect(page.locator('.cods-checkbox--card').first()).toHaveCSS(
    'width',
    '240px',
  );
  await expect(card).toHaveCSS('padding-inline-start', '44px');
  await card.click();
  await expect(page.locator('#checkbox-card')).toBeChecked();
  await expect(card).toHaveCSS('background-color', 'rgb(217, 232, 246)');
  await page.locator('#checkbox-card').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#checkbox-card')).not.toBeChecked();
  await page.keyboard.press('Tab');
  await page.locator('#checkbox-card').focus();
  await expect(card).toHaveCSS(
    'box-shadow',
    'rgb(196, 197, 201) 0px 0px 0px 2px inset, rgb(255, 255, 255) 0px 0px 0px 2px, rgb(23, 59, 179) 0px 0px 0px 4px',
  );
  await expect(page.locator('#checkbox-card-disabled')).toBeDisabled();
});

test('hover preserves selected and invalid borders and mixed card surface', async ({
  page,
}) => {
  for (const [id, color] of [
    ['checkbox-checked', 'rgb(0, 25, 112)'],
    ['checkbox-error', 'rgb(181, 9, 9)'],
  ] as const) {
    const input = page.locator(`#${id}`);
    const label = page.locator(`label[for=${id}]`);
    // Expose the native input so pointer hover exercises its CSS state.
    await input.evaluate((element) => {
      Object.assign(element.style, {
        position: 'static',
        clip: 'auto',
        width: '20px',
        height: '20px',
      });
    });
    await input.hover();
    expect(
      await label.evaluate(
        (element) => getComputedStyle(element, '::before').borderColor,
      ),
    ).toBe(color);
  }
  const selectedCard = page.locator('label[for=checkbox-card-checked]');
  await selectedCard.hover();
  await expect(selectedCard).toHaveCSS(
    'box-shadow',
    'rgb(0, 25, 112) 0px 0px 0px 2px inset',
  );
  const mixed = page.locator('#checkbox-card-indeterminate');
  const card = page.locator('label[for=checkbox-card-indeterminate]');
  await expect(mixed).toHaveJSProperty('indeterminate', true);
  await card.hover();
  await expect(card).toHaveCSS('background-color', 'rgb(217, 232, 246)');
  await expect(card).toHaveCSS(
    'box-shadow',
    'rgb(0, 25, 112) 0px 0px 0px 2px inset',
  );
  const disabled = page.locator('#checkbox-card-disabled-checked');
  await expect(disabled).toBeDisabled();
  await expect(disabled).toBeChecked();
  await expect(
    page.locator('label[for=checkbox-card-disabled-checked]'),
  ).toHaveCSS('box-shadow', 'none');
});

test('focused selected cards retain their border and card errors align with labels', async ({
  page,
}) => {
  for (const id of ['checkbox-card-checked', 'checkbox-card-indeterminate']) {
    const input = page.locator(`#${id}`);
    const label = page.locator(`label[for=${id}]`);
    await page.keyboard.press('Tab');
    await input.focus();
    await label.hover();
    await expect(label).toHaveCSS(
      'box-shadow',
      'rgb(0, 25, 112) 0px 0px 0px 2px inset, rgb(255, 255, 255) 0px 0px 0px 2px, rgb(23, 59, 179) 0px 0px 0px 4px',
    );
  }
  const alignment = await page.locator('#checkbox-card').evaluate((input) => {
    const label = input.nextElementSibling!;
    const error = document.createElement('p');
    error.className = 'cods-checkbox__error';
    error.textContent = 'Error: Select an option.';
    input.parentElement!.append(error);
    return {
      label:
        label.getBoundingClientRect().left +
        parseFloat(getComputedStyle(label).paddingLeft),
      error:
        error.getBoundingClientRect().left +
        parseFloat(getComputedStyle(error).paddingLeft),
    };
  });
  expect(alignment.error).toBe(alignment.label);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(
    page.locator('#checkbox-card + label + .cods-checkbox__error'),
  ).toHaveCSS('padding-inline-start', '0px');
});
