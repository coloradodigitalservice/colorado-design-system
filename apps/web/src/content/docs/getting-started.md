---
title: Getting started
description: Install the Colorado Design System and try your first component.
navLabel: Getting started
order: 1
---

Colorado Design System 1.0 is the first supported release. Use components marked **stable**, such as [Site Alert](../site-alert/) and [Accordion](../accordion/). The [Videos](../videos/) component is available for evaluation but is not part of the supported component contract.

## Use the design system

The documentation site consumes the design-system package and its generated tokens. Component behavior belongs to the design-system package, not to this site.

## Install the packages

Install both packages together. The default npm dist-tag (`latest`) is for supported releases:

```sh
npm install @colorado-digital-service/colorado-design-tokens @colorado-digital-service/colorado-design-system
```

If a release is not yet available from npm, download the two `.tgz` archives for the same version from [GitHub Releases](https://github.com/coloradodigitalservice/colorado-design-system/releases), verify them against `SHA256SUMS`, and install them together. The design system requires the exact matching tokens version.

```sh
npm install ./colorado-digital-service-colorado-design-tokens-1.0.0.tgz ./colorado-digital-service-colorado-design-system-1.0.0.tgz
```

Consumers without a package manager can use the `colorado-design-system-*.tar.gz` archive from the same release, which contains the built `dist/` files and token outputs. See the repository's release documentation for the full contents and verification steps.

## Load the styles

Load the token custom properties, then the design-system stylesheet, once per page. Components read `--cods-*` custom properties from the tokens, so both are required:

```js
import '@colorado-digital-service/colorado-design-tokens/tokens.css';
import '@colorado-digital-service/colorado-design-system/styles.css';
```

The stylesheet places USWDS in the lowest cascade layer and CoDS rules in the `cods.*` layers above it, so your own unlayered CSS overrides both.

Open Sans, Source Code Pro, and Roboto Slab Medium are included with their font licenses. The CoDS package does not bundle or automatically download Museo Slab; h1 uses Roboto Slab Medium unless you supply a separately licensed webfont. This documentation site loads its own hosted Museo Slab fonts. See [Typography](../typography/) for acquisition, self-hosting, and verification instructions.

## Choose a component

- [Site Alert](../site-alert/): a static sitewide notice that needs no JavaScript.
- [Accordion](../accordion/): related collapsible sections. Import and initialize the controller as described on its page.

Each component page links to its canonical HTML fixture and metadata, which are the same files used by Storybook and the automated tests.
