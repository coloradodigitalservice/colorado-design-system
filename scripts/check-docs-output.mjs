#!/usr/bin/env node

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { JSDOM } from 'jsdom';
import { loadComponents, checkComponentAssets } from './component-fixtures.mjs';
import {
  componentMarkup,
  previewCode,
  withAssetBase,
} from '../apps/web/src/lib/preview-markup.mjs';
import { docsPages } from '../apps/web/src/lib/docs-pages.mjs';

const root = resolve(
  fileURLToPath(new URL('../apps/web/dist/', import.meta.url)),
);
const basePath = (process.env.PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');
const designSystemVersion = JSON.parse(
  readFileSync(
    new URL('../packages/colorado-design-system/package.json', import.meta.url),
    'utf8',
  ),
).version;
const pages = [];
const failures = [];

function visit(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) visit(path);
    else if (entry.name.endsWith('.html')) pages.push(path);
  }
}

checkComponentAssets();
for (const component of loadComponents()) {
  for (const slug of docsPages(component.name))
    checkPage(component, slug, join(root, slug, 'index.html'));
}

function checkPage(component, slug, page) {
  if (!existsSync(page)) {
    failures.push(`${slug}: missing documentation page`);
    return;
  }
  const dom = new JSDOM(readFileSync(page, 'utf8'));
  const previewCodeBlock = dom.window.document.querySelector(
    '[data-cods-docs-preview-code] code',
  );
  if (previewCodeBlock) {
    // Hardened pages show a curated preview instead of every fixture state.
    // Each previewed state must match its canonical fixture exactly, and the
    // code block must be exactly the markup that renders the preview.
    const preview = dom.window.document.querySelector(
      '[data-cods-docs-preview]',
    );
    const assetBase = preview?.getAttribute(
      'data-cods-docs-preview-asset-base',
    );
    const spriteUrl = preview?.getAttribute('data-cods-docs-preview-sprite');
    const cardImageUrl = preview?.getAttribute(
      'data-cods-docs-preview-card-image',
    );
    const items = [];
    for (const figure of dom.window.document.querySelectorAll(
      '[data-cods-docs-preview-state]',
    )) {
      const state = figure.getAttribute('data-cods-docs-preview-state');
      const example = component.examples.examples.find(
        (candidate) => candidate.state === state,
      );
      if (!example) {
        failures.push(`${slug}/${state}: unknown preview state`);
        continue;
      }
      const markup = withAssetBase(
        componentMarkup(
          example.code,
          spriteUrl ?? undefined,
          cardImageUrl ?? undefined,
        ),
        assetBase ?? undefined,
      );
      const template = dom.window.document.createElement('template');
      template.innerHTML = markup;
      const rendered = figure.cloneNode(true);
      rendered.querySelector('figcaption')?.remove();
      if (rendered.innerHTML.trim() !== template.innerHTML.trim())
        failures.push(`${slug}/${state}: rendered preview drift`);
      items.push({
        label: figure.getAttribute('data-cods-docs-preview-label'),
        markup,
      });
    }
    if (!items.length) failures.push(`${slug}: preview has no fixture states`);
    if (previewCodeBlock.textContent !== previewCode(items))
      failures.push(`${slug}: preview code drift`);
    dom.window.close();
    return;
  }
  // Header previews live in separate documents: expanded states reuse the same
  // authored markup as default and full, so only those two samples are shown.
  const examples =
    component.name === 'header'
      ? component.examples.examples.filter(({ state }) =>
          ['default', 'full'].includes(state),
        )
      : component.examples.examples;
  for (const example of examples) {
    const code = dom.window.document.querySelector(
      `[data-cods-example="${example.state}"] code`,
    );
    if (code?.textContent !== example.code)
      failures.push(`${slug}/${example.state}: documentation code drift`);
  }
  dom.window.close();
}
visit(root);
if (!pages.length) failures.push('No static HTML pages were generated');

for (const page of pages) {
  const document = new JSDOM(readFileSync(page, 'utf8')).window.document;
  const label = page.slice(root.length + 1);
  const pagePath = relative(root, page).split(sep).join('/');
  // This player is loaded inside an iframe; it is not a documentation page.
  if (pagePath === 'videos/embedded-example.html') continue;
  // The Header preview is also iframe-only: a page supports one Header.
  if (pagePath.startsWith('header/preview/')) continue;
  const pageUrl = new URL(
    `${basePath}/${pagePath.replace(/index\.html$/, '')}`,
    'https://docs.example.gov',
  );
  if (document.documentElement.lang !== 'en')
    failures.push(`${label}: missing language`);
  for (const landmark of ['header', 'main', 'footer']) {
    const pageLandmarks = Array.from(
      document.querySelectorAll(landmark),
    ).filter((element) => !element.closest('[data-cods-docs-preview]'));
    if (pageLandmarks.length !== 1)
      failures.push(`${label}: expected exactly one ${landmark} landmark`);
  }
  if (
    ![
      'index.html',
      'about/index.html',
      'components/index.html',
      'getting-started/index.html',
    ].includes(pagePath) &&
    document.querySelectorAll('nav[aria-label="Documentation"]').length !== 1
  )
    failures.push(`${label}: missing labeled documentation navigation`);
  for (const sidebar of document.querySelectorAll('.cods-docs-nav')) {
    const links = sidebar.querySelectorAll('a');
    const componentLinks = sidebar.querySelectorAll(
      '.usa-sidenav.cods-side-navigation__list > .usa-sidenav__item.cods-side-navigation__item > a.cods-side-navigation__link',
    );
    if (
      !sidebar.matches('nav.cods-side-navigation') ||
      !links.length ||
      componentLinks.length !== links.length
    )
      failures.push(
        `${label}: sidebar must use Side Navigation for every link`,
      );
  }
  if (document.querySelectorAll('h1').length !== 1)
    failures.push(`${label}: expected exactly one h1`);
  const release = document.querySelector('footer [data-cods-release]');
  if (release?.getAttribute('data-cods-release') !== designSystemVersion)
    failures.push(`${label}: footer must show release ${designSystemVersion}`);
  const main = document.querySelector('main[id]');
  if (!main || !document.querySelector(`a[href="#${main.id}"]`))
    failures.push(`${label}: skip link does not target main`);

  for (const anchor of document.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href');
    if (!href) continue;
    if (
      !anchor.textContent?.trim() &&
      !anchor.getAttribute('aria-label')?.trim()
    ) {
      failures.push(`${label}: empty link text`);
    }
    if (href.startsWith('#')) {
      if (!document.getElementById(href.slice(1)))
        failures.push(`${label}: broken ${href}`);
    } else {
      const target = new URL(href, pageUrl);
      if (target.origin !== pageUrl.origin) continue;
      if (basePath && !target.pathname.startsWith(`${basePath}/`)) {
        failures.push(
          `${label}: link is missing the deployment base path: ${href}`,
        );
        continue;
      }
      const targetPath = basePath
        ? target.pathname.slice(basePath.length)
        : target.pathname;
      const output = join(
        root,
        decodeURIComponent(targetPath).replace(/^\/+/, ''),
        targetPath.endsWith('/') ? 'index.html' : '',
      );
      if (!existsSync(output)) failures.push(`${label}: broken ${href}`);
    }
  }

  for (const resource of document.querySelectorAll(
    'link[href], script[src], img[src]',
  )) {
    const attribute = resource.hasAttribute('href') ? 'href' : 'src';
    const href = resource.getAttribute(attribute);
    if (!href) continue;
    const target = new URL(href, pageUrl);
    if (target.origin !== pageUrl.origin) continue;
    if (basePath && !target.pathname.startsWith(`${basePath}/`)) {
      failures.push(
        `${label}: asset is missing the deployment base path: ${href}`,
      );
      continue;
    }
    const targetPath = basePath
      ? target.pathname.slice(basePath.length)
      : target.pathname;
    const output = join(
      root,
      decodeURIComponent(targetPath).replace(/^\/+/, ''),
    );
    if (!existsSync(output)) failures.push(`${label}: missing asset ${href}`);
  }
}

if (failures.length) {
  for (const failure of failures) process.stderr.write(`✗ ${failure}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(
    `✓ ${pages.length} static documentation pages: links and structural accessibility checks passed\n`,
  );
}
