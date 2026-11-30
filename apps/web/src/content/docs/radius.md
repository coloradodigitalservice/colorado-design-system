---
title: Radius
description: Corner-radius tokens for Colorado digital services.
navLabel: Radius
section: foundation
order: 32
figma: https://www.figma.com/design/jQ3EiYqe3uEvFbid5ewc41/Colorado-Design-System?node-id=1700-11746
---

Radius controls how rounded an element's corners appear. The Colorado Design System provides five radius tokens, from square corners to a fully rounded shape.

## Guidelines

Radius helps communicate visual hierarchy. The [Radius design reference](https://www.figma.com/design/jQ3EiYqe3uEvFbid5ewc41/Colorado-Design-System?node-id=1700-11746) balances the authority of state services with an approachable experience.

- Use square or slightly rounded corners on structural elements such as headers, sidebars, and data tables to convey stability and precision.
- Use the medium radius for a subtle, approachable rounding on interactive elements such as buttons and form inputs.

Follow the recommended design uses in the examples below. When using a built-in component, keep its shipped styles.

## Use the tokens

### CSS

Use the generated CSS custom properties when styling a custom element. For example:

```css
.example {
  border-radius: var(--cods-radius-md);
}
```

### Figma

1. Select the layer you want to round.
2. In the Design panel, click the variable icon in the corner radius field.
3. Choose the radius variable from the design system variables.

## Radius examples

Each swatch shows the CSS token name, its generated value, and its recommended design use.
