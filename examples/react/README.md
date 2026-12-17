# Use the Colorado Design System in React

Use the existing CoDS packages in your React app. CoDS does not ship an official React component library or adapter.

1. [Install the matching token and design system packages](../../README.md#installing-cods).
2. Load the styles once in your app entry point (or your framework's global stylesheet entry):

   ```js
   import '@colorado-digital-service/colorado-design-tokens/tokens.css';
   import '@colorado-digital-service/colorado-design-system/styles.css';
   ```

3. Convert the canonical component markup to JSX: use `className`, keep the `data-*` and `aria-*` attributes, and preserve the documented structure. Static components need no lifecycle code.

## Interactive example: Accordion

Use a ref for the root and initialize the controller in an effect after React commits the markup. The CoDS JavaScript entry point accesses the DOM when imported, so load it inside the effect, not at the top of a file that might be evaluated on the server. In a React Server Components framework, keep the `'use client'` directive.

```jsx
'use client';

import { useEffect, useId, useRef } from 'react';

export function ApplicationAccordion() {
  const rootRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    let destroy;

    import('@colorado-digital-service/colorado-design-system')
      .then(({ initAccordion, destroyAccordion }) => {
        if (cancelled) return;
        initAccordion(root);
        destroy = () => destroyAccordion(root);
      })
      .catch((error) =>
        console.error('Could not initialize the CoDS accordion.', error),
      );

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="usa-accordion cods-accordion"
      data-cods-accordion=""
    >
      <h2 className="usa-accordion__heading cods-accordion__heading">
        <button
          type="button"
          className="usa-accordion__button cods-accordion__trigger"
          data-cods-accordion-trigger=""
          data-cods-accordion-expanded="false"
          aria-expanded="true"
          aria-controls={panelId}
        >
          What do I need to apply?
        </button>
      </h2>
      <div
        id={panelId}
        className="usa-accordion__content cods-accordion__panel"
        data-cods-accordion-panel=""
      >
        <p>Have your contact information ready.</p>
      </div>
    </div>
  );
}
```

The panel starts visible in the HTML. `data-cods-accordion-expanded="false"` tells CoDS to collapse it after initialization. Cleanup restores the authored state and prevents a pending import from initializing a stale root, including during React Strict Mode's effect replay. Let CoDS own the live `aria-expanded` and `hidden` attributes rather than driving them with React state. If you replace the set of triggers or panels, remount the accordion with a new React `key` so the controller can discover the new markup. See the [Accordion reference](../../apps/web/src/content/docs/accordion.md) for options, events, and programmatic toggling.
