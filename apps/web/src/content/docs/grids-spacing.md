---
title: Grids & Spacing
description: Use spacing tokens and responsive layouts to organize content.
navLabel: Grids & Spacing
section: foundation
order: 30
---

Consistent spacing groups related content and creates room between sections. Grids help content adapt to the space available while preserving its reading order.

## Spacing scale

Start with the [USWDS spacing units](https://designsystem.digital.gov/design-tokens/spacing-units/) when using USWDS utilities. The scale targets 8px increments at a 16px root font size and includes smaller steps. For custom CSS, use the shipped CoDS properties below.

## Responsive grids

Start with the [USWDS layout grid](https://designsystem.digital.gov/utilities/layout-grid/). Use `grid-row` for the row and responsive column classes to change how many items fit. Keep the source order meaningful for keyboard and screen-reader users. Check layouts at narrow and intermediate widths and at 400% zoom.

The example uses full-width items on mobile, half-width items from the shipped `tablet` breakpoint (640px), and third-width items from `desktop` (1024px). It uses `1rem` horizontal gutters on mobile and `2rem` from `tablet` (16px and 32px at a 16px root font size).

## Examples

The spacing examples show each shipped token and its value. The grid example keeps items in source order as columns change.
