---
title: Getting started
description: A representative page for the Colorado Design System documentation foundation.
navLabel: Getting started
order: 1
---

This page explains how to install the Colorado Design System development release and use [Site Alert](../site-alert/) and [Accordion](../accordion/). Accordion is **stable** and Site Alert is **experimental**. The `0.x` development release is not supported.

## Use the design system

The documentation site consumes the design-system package and its generated tokens. Component behavior belongs to the design-system package, not to this site.

## Install the development release

The repository's `0.x` development releases use the `dev` dist-tag. After a release is published, install both packages with that tag:

```sh
npm install @colorado-digital-service/colorado-design-tokens@dev @colorado-digital-service/colorado-design-system@dev
```

While a release is not yet available from npm, download the `colorado-digital-service-colorado-design-tokens-*.tgz` and `colorado-digital-service-colorado-design-system-*.tgz` archives from the GitHub prerelease, verify them against `SHA256SUMS`, and install both together because they depend on each other at an exact version.

```sh
npm install ./colorado-digital-service-colorado-design-tokens-<version>.tgz ./colorado-digital-service-colorado-design-system-<version>.tgz
```

Consumers without a package manager can use the `colorado-design-system-*.tar.gz` archive from the same release, which contains the built `dist/` files and token outputs. See the repository's release documentation for the full contents and verification steps.

## Load the styles

Load the token custom properties, then the design-system stylesheet, once per page. Components read `--cods-*` custom properties from the tokens, so both are required:

```js
import '@colorado-digital-service/colorado-design-tokens/tokens.css';
import '@colorado-digital-service/colorado-design-system/styles.css';
```

The stylesheet places USWDS in the lowest cascade layer and CoDS rules in the `cods.*` layers above it, so your own unlayered CSS overrides both.

Open Sans and Source Code Pro are included with their font licenses. The CoDS package does not bundle or automatically download Museo Slab; h1 uses its existing system-font fallback unless you supply a separately licensed webfont. This documentation site loads its own hosted Museo Slab fonts. See [Typography](../typography/) for acquisition, self-hosting, and verification instructions.

## Choose a component

- [Site Alert](../site-alert/): a static sitewide notice that needs no JavaScript.
- [Accordion](../accordion/): related collapsible sections. Import and initialize the controller as described on its page.

Each component page links to its canonical HTML fixture and metadata, which are the same files used by Storybook and the automated tests.
