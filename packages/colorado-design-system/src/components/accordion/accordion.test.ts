import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import uswdsAccordion from '@uswds/uswds/js/usa-accordion';
import { init, initAll, destroy, setExpanded } from './accordion.js';

import fixture from './accordion.fixture.html?raw';
const rootFor = (state = 'default') =>
  document.querySelector<HTMLElement>(
    `[data-cods-fixture-state="${state}"] [data-cods-accordion]`,
  )!;
const buttons = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-cods-accordion-trigger]'),
  );
const panels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[data-cods-accordion-panel]'));

beforeEach(() => {
  document.body.innerHTML = fixture;
});
afterEach(() => {
  document
    .querySelectorAll<HTMLElement>('[data-cods-accordion]')
    .forEach(destroy);
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('USWDS accordion lifecycle', () => {
  it('keeps every panel readable in authored markup without JavaScript', () => {
    expect(document.querySelectorAll('[hidden]')).toHaveLength(0);
    expect(
      Array.from(document.querySelectorAll('button')).every(
        (button) => button.getAttribute('aria-expanded') === 'true',
      ),
    ).toBe(true);
  });
  it('reads declared states and single-open behavior, dispatching settled events', () => {
    const root = rootFor();
    root.setAttribute('data-cods-accordion-single', '');
    const events: unknown[] = [];
    const onChange = (event: Event) => {
      events.push((event as CustomEvent).detail);
      expect(
        buttons(root).map((button) => button.getAttribute('aria-expanded')),
      ).toEqual(['false', 'true', 'false']);
    };
    document.body.addEventListener('cods-accordion:change', onChange);
    init(root);
    expect(panels(root).map((panel) => panel.hidden)).toEqual([
      false,
      true,
      true,
    ]);
    buttons(root)[1].click();
    expect(events).toEqual([
      { panelId: 'accordion-default-1', expanded: false },
      { panelId: 'accordion-default-2', expanded: true },
    ]);
    expect(panels(root).map((panel) => panel.hidden)).toEqual([
      true,
      false,
      true,
    ]);
    document.body.removeEventListener('cods-accordion:change', onChange);
  });
  it('does not bind twice and does not emit on initialization or redundant calls', () => {
    const root = rootFor();
    const listener = vi.fn();
    root.addEventListener('cods-accordion:change', listener);
    init(root);
    init(root);
    setExpanded(root, 'accordion-default-1', true);
    expect(listener).not.toHaveBeenCalled();
    buttons(root)[0].click();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(panels(root)[0].hidden).toBe(true);
  });
  it('allows all panels to close and supports independent multiple-open panels', () => {
    const root = rootFor();
    buttons(root)[1].setAttribute('data-cods-accordion-expanded', 'true');
    init(root);
    expect(panels(root).map((panel) => panel.hidden)).toEqual([
      false,
      false,
      true,
    ]);
    buttons(root)[2].click();
    expect(panels(root).every((panel) => !panel.hidden)).toBe(true);
    buttons(root)[0].click();
    buttons(root)[1].click();
    buttons(root)[2].click();
    expect(panels(root).every((panel) => panel.hidden)).toBe(true);
  });
  it('returns focus from a closing panel to its trigger', () => {
    const root = rootFor();
    root.setAttribute('data-cods-accordion-single', '');
    init(root);
    setExpanded(root, 'accordion-default-2', true);
    root.querySelector('a')!.focus();
    setExpanded(root, 'accordion-default-1', true);
    expect(document.activeElement).toBe(buttons(root)[1]);
  });
  it('restores focus even when hiding clears the active element before toggle returns', () => {
    const root = rootFor();
    init(root);
    setExpanded(root, 'accordion-default-2', true);
    const link = root.querySelector('a')!;
    link.focus();
    const toggle = uswdsAccordion.toggle;
    vi.spyOn(uswdsAccordion, 'toggle').mockImplementation(
      (button, expanded) => {
        toggle(button, expanded);
        // Model the early focus reset identified in review. jsdom does not
        // automatically blur an element when its containing panel is hidden.
        if (panels(root)[1].hidden) link.blur();
      },
    );
    setExpanded(root, 'accordion-default-2', false);
    expect(document.activeElement).toBe(buttons(root)[1]);
  });
  it('returns focus to the trigger when delayed initialization closes its panel', () => {
    const root = rootFor();
    const listener = vi.fn();
    root.addEventListener('cods-accordion:change', listener);
    root.querySelector('a')!.focus();
    init(root);
    expect(panels(root)[1].hidden).toBe(true);
    expect(document.activeElement).toBe(buttons(root)[1]);
    init(root);
    expect(document.activeElement).toBe(buttons(root)[1]);
    expect(listener).not.toHaveBeenCalled();
  });
  it('keeps focus in content that remains open after initialization settles', () => {
    const root = rootFor();
    buttons(root)[1].setAttribute('data-cods-accordion-expanded', 'true');
    const link = root.querySelector('a')!;
    link.focus();
    init(root);
    expect(panels(root).map((panel) => panel.hidden)).toEqual([
      false,
      false,
      true,
    ]);
    expect(document.activeElement).toBe(link);
  });
  it('restores focus when single-open initialization closes an initially open panel', () => {
    const root = rootFor();
    root.setAttribute('data-cods-accordion-single', '');
    buttons(root)[1].setAttribute('data-cods-accordion-expanded', 'true');
    panels(root)[0].tabIndex = -1;
    panels(root)[0].focus();
    init(root);
    expect(panels(root).map((panel) => panel.hidden)).toEqual([
      true,
      false,
      true,
    ]);
    expect(document.activeElement).toBe(buttons(root)[0]);
  });
  it('restores exactly the authored markup and removes listeners', () => {
    const root = rootFor();
    const original = root.outerHTML;
    init(root);
    buttons(root)[1].click();
    destroy(root);
    destroy(root);
    expect(root.outerHTML).toBe(original);
    buttons(root)[0].click();
    expect(root.outerHTML).toBe(original);
    init(root);
    expect(panels(root).map((panel) => panel.hidden)).toEqual([
      false,
      true,
      true,
    ]);
  });
  it('restores pre-existing hidden and integration attributes', () => {
    const root = rootFor();
    root.setAttribute('data-allow-multiple', 'original');
    root.setAttribute('data-cods-accordion-enhanced', 'original');
    panels(root)[1].setAttribute('hidden', 'hidden');
    const original = root.cloneNode(true);
    init(root);
    destroy(root);
    expect(root.isEqualNode(original)).toBe(true);
  });
  it('ignores disabled triggers and unknown or uninitialized panels', () => {
    const root = rootFor('disabled');
    const original = root.outerHTML;
    setExpanded(root, 'accordion-disabled-1', true);
    destroy(root);
    expect(root.outerHTML).toBe(original);
    init(root);
    setExpanded(root, 'accordion-disabled-1', true);
    buttons(root)[0].click();
    expect(panels(root)[0].hidden).toBe(false);
    setExpanded(root, 'missing', true);
    expect(panels(root)[0].hidden).toBe(false);
  });
  it.each([
    ['a missing', 'missing'],
    ['a duplicate', 'accordion-default-1'],
  ])(
    'leaves markup with %s target unchanged, warns once, and can retry after repair',
    (_, target) => {
      const root = rootFor();
      buttons(root)[1].setAttribute('aria-controls', target);
      const original = root.outerHTML;
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      init(root);
      init(root);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(root.outerHTML).toBe(original);
      buttons(root)[1].setAttribute('aria-controls', 'accordion-default-2');
      init(root);
      expect(panels(root)[1].hidden).toBe(true);
    },
  );
  it('initializes dynamically inserted roots and includes a root container itself', () => {
    document.body.innerHTML = '';
    const container = document.createElement('div');
    container.innerHTML = fixture;
    document.body.append(container);
    const root = rootFor();
    initAll(root);
    expect(panels(root)[1].hidden).toBe(true);
    initAll(container);
    expect(
      rootFor('multiple').hasAttribute('data-cods-accordion-enhanced'),
    ).toBe(true);
  });
  it('keeps independent roots active after another is destroyed', () => {
    const first = rootFor();
    const second = rootFor('multiple');
    initAll();
    destroy(first);
    buttons(second)[1].click();
    expect(panels(second)[1].hidden).toBe(true);
  });
  it('leaves unsupported nested accordions readable and unchanged', () => {
    const outer = rootFor();
    panels(outer)[0].append(rootFor('multiple'));
    const original = outer.outerHTML;
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    initAll(outer);
    expect(outer.outerHTML).toBe(original);
  });
  it('uses the upstream lifecycle once and removes it on destroy', () => {
    const root = rootFor();
    const on = vi.spyOn(uswdsAccordion, 'on');
    const off = vi.spyOn(uswdsAccordion, 'off');
    init(root);
    init(root);
    expect(on).toHaveBeenCalledExactlyOnceWith(root);
    destroy(root);
    destroy(root);
    expect(off).toHaveBeenCalledExactlyOnceWith(root);
  });
  it('reports upstream attribute changes once after state settles', async () => {
    const root = rootFor();
    init(root);
    const listener = vi.fn();
    root.addEventListener('cods-accordion:change', listener);
    uswdsAccordion.toggle(buttons(root)[1], true);
    await Promise.resolve();
    expect(listener).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        detail: { panelId: 'accordion-default-2', expanded: true },
      }),
    );
    expect(panels(root).map((panel) => panel.hidden)).toEqual([
      false,
      false,
      true,
    ]);
    destroy(root);
    await Promise.resolve();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
