# Colorado Design System

The Colorado Design System (CoDS) helps State of Colorado teams build accessible, consistent digital services. It provides design tokens, reusable components, and guidance for using them. CoDS builds on the [U.S. Web Design System (USWDS)](https://designsystem.digital.gov/) and adds Colorado's visual language and components.

This repository contains the packages and the source for the [public reference site](https://coloradodigitalservice.github.io/colorado-design-system/). Storybook is a separate workbench for development and testing.

## Contents

- [Releases](#releases)
- [Getting started](#getting-started)
- [Installing CoDS](#installing-cods)
- [Using CSS and JavaScript](#using-css-and-javascript)
- [What's included](#whats-included)
- [Accessibility](#accessibility)
- [Contributing](#contributing)
- [Licenses and attribution](#licenses-and-attribution)

## Releases

See [GitHub Releases](https://github.com/coloradodigitalservice/colorado-design-system/releases) for release notes and versioned downloads. Version `1.0.0` is the first State-approved supported release. Support covers the design tokens and components marked stable. [Videos](apps/web/src/content/docs/videos.md) remains experimental and is not part of the supported component contract. The `0.x` series remains available as unsupported development prereleases.

## Getting started

- **Designers:** Browse the public reference site for foundations such as color and typography, component examples, and usage guidance. Released token values are maintained in Git, not in the design kit.
- **Developers:** Follow the [getting started guide](apps/web/src/content/docs/getting-started.md), then copy the canonical markup from the relevant component page. See the [plain HTML example](examples/static-html/) for a project without a framework or the [React integration guide](examples/react/README.md) for using CoDS in a React app.
- **Contributors:** Start with the [contributor guide](CONTRIBUTING.md) to set up the repository locally.

## Installing CoDS

In your application (not this monorepo), install the two packages together. The default npm dist-tag (`latest`) is for supported releases:

```sh
npm install @colorado-digital-service/colorado-design-tokens @colorado-digital-service/colorado-design-system
```

If a version is not available on npm, download the two `.tgz` package archives for the same version from [GitHub Releases](https://github.com/coloradodigitalservice/colorado-design-system/releases). Without a package manager, use the `colorado-design-system-*.tar.gz` distribution archive instead. [Verify and install the downloads](RELEASE.md#verify-and-install-downloads) before using them.

## Using CSS and JavaScript

Load the tokens stylesheet first and the component stylesheet second, once per page:

```js
import '@colorado-digital-service/colorado-design-tokens/tokens.css';
import '@colorado-digital-service/colorado-design-system/styles.css';
```

Start with the precompiled styles; you do not need to compile USWDS Sass. USWDS styles are already included in the CoDS stylesheet below the `cods.*` cascade layers. Use the documented tokens and component custom properties for theming rather than editing installed files.

Static components such as [Site Alert](apps/web/src/content/docs/site-alert.md) need only styles and markup. Interactive components such as [Accordion](apps/web/src/content/docs/accordion.md) use controllers exported from the CoDS package. Follow the component's initialization and cleanup instructions; don't load a second USWDS runtime to initialize the same markup.

For example, run this in a browser module after adding the Accordion markup to the page:

```js
import { initAccordion } from '@colorado-digital-service/colorado-design-system';

document.querySelectorAll('[data-cods-accordion]').forEach(initAccordion);
```

If your app removes an accordion, call `destroyAccordion(root)` from the same package before discarding its markup. For server-rendered apps, load the JavaScript only on the client, as shown in the [React example](examples/react/README.md).

## What's included

| Location                                          | Purpose                                                                                                                 |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [Design tokens](packages/colorado-design-tokens/) | DTCG source and generated CSS, Sass, JSON, and TypeScript                                                               |
| [Design system](packages/colorado-design-system/) | Compiled CSS, JavaScript controllers, TypeScript declarations, component fixtures and metadata, icons, and other assets |
| [Public reference site](apps/web/)                | Astro source for usage guidance, foundations, and examples                                                              |
| [Storybook](apps/storybook/)                      | Engineering and QA workbench using the canonical component fixtures                                                     |
| [Examples](examples/)                             | Integration guidance and a plain HTML consumer project                                                                  |

The two `@colorado-digital-service` packages are the consumer packages; the apps and the plain HTML example are private workspaces. See the [design system package guide](packages/colorado-design-system/README.md) for details on exports and build output.

## Accessibility

Start with the canonical markup and review each component's maturity, accessibility guidance, and evidence. CoDS requires accessibility evidence for experimental and stable components, with human screen-reader review and sign-off before stabilization. Component evidence does not establish conformance for a whole site: test the finished experience with your own content, styling, and interactions.

## Contributing

Use [GitHub Issues](https://github.com/coloradodigitalservice/colorado-design-system/issues) to report bugs or propose improvements. See [Contributing](CONTRIBUTING.md) for setup and pull requests, [Code of Conduct](CODE_OF_CONDUCT.md) for participation expectations, and [Security](SECURITY.md) for private vulnerability reporting.

## Licenses and attribution

CoDS is licensed under the [MIT License](LICENSE), copyright 2026 State of Colorado. Third-party assets retain their own terms; see the [third-party license index](packages/colorado-design-system/src/assets/licenses/THIRD-PARTY-LICENSES.md). Museo Slab is not bundled and must be licensed separately; see the [Typography guide](apps/web/src/content/docs/typography.md).

CoDS incorporates styles and behavior from [USWDS](https://designsystem.digital.gov/), a public-domain design system maintained by the U.S. General Services Administration.
