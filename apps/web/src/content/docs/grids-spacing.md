---
title: Grids & Spacing
description: Use spacing tokens and responsive layouts to organize content.
navLabel: Grids & Spacing
section: foundation
order: 30
figma: https://www.figma.com/design/jQ3EiYqe3uEvFbid5ewc41/Colorado-Design-System?node-id=696-3181
---

Consistent spacing groups related content and creates room between sections. Grids help content adapt to the space available while preserving its reading order.

## Spacing scale

Start with the [USWDS spacing units](https://designsystem.digital.gov/design-tokens/spacing-units/) when using USWDS utilities. The scale is based on 8px increments and includes smaller steps. For custom CSS, use the shipped CoDS properties below. For example, USWDS spacing unit `2` and `--cods-space-md` both represent 16px. The [Figma design reference](https://www.figma.com/design/jQ3EiYqe3uEvFbid5ewc41/Colorado-Design-System?node-id=696-3181) uses different names for some values. Use the names shown below in CSS.

## Responsive grids

Start with the [USWDS layout grid](https://designsystem.digital.gov/utilities/layout-grid/). Use `grid-row` for the row and responsive column classes to change how many items fit. Keep the source order meaningful for keyboard and screen-reader users. Check layouts at narrow and intermediate widths and at 400% zoom.

The example uses full-width items on mobile, half-width items from the shipped `tablet` breakpoint (640px), and third-width items from `desktop` (1024px). It uses 16px horizontal gutters on mobile and 32px from `tablet`. These match the standard mobile and wider gutter sizes in Figma. The Figma layouts switch at 768px and 1280px and show a 12px gutter on small mobile. Those differences need design and technical review before adopting them as shared layout settings.

## Examples

The spacing examples show each shipped token and its value. The grid example keeps items in source order as columns change.
