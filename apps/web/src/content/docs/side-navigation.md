---
title: Side Navigation
description: A list of links to related pages within a section.
navLabel: Side Navigation
order: 150
accessibilityStatus: Experimental. Automated and manual accessibility review is in progress; screen-reader testing requires a human reviewer.
---

## Guidance

### When to use

Use side navigation to help people move between related pages in a section.
Use [In-Page Navigation](../in-page-navigation/) for links to sections on the
same page. Keep labels short and consistent with their destinations.

### Accessibility

- Give each navigation landmark a distinct accessible name.
- Mark the current page link with `aria-current="page"` and `usa-current`.
- Links follow the normal Tab and Shift+Tab order; Enter follows a link.
- Keep all links available without JavaScript and translate the landmark label
  and link text along with the page.

## Specifications

Pair CoDS classes with the USWDS classes in the preview. Use
`cods-side-navigation` on the named `<nav>`, `cods-side-navigation__list`
alongside `usa-sidenav`, `cods-side-navigation__item` alongside
`usa-sidenav__item`, and `cods-side-navigation__sublist` alongside
`usa-sidenav__sublist`. Add `cods-side-navigation__link` to links.

The link list sits in an elevated container without row dividers and fits its
parent column. The current page has a leading indicator and a shaded row;
hover underlines the link, keyboard focus draws an outline, and pressing a link
uses a dark background.

The component is static and needs no JavaScript. The documentation site shows
the list directly on desktop and wraps it in a disclosure at narrower widths.
That disclosure is not part of the component.
