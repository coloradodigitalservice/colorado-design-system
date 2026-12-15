import { defineConfig } from 'astro/config';
import { siteLinkAttributes } from './src/lib/site-links.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import { codsIcons } from '@colorado-digital-service/colorado-design-system/icons/vite';

const basePath = process.env.PUBLIC_BASE_PATH ?? '';

export default defineConfig({
  base: basePath || '/',
  output: 'static',
  markdown: {
    syntaxHighlight: false,
    processor: satteri({
      hastPlugins: [
        {
          name: 'cods-content-links',
          element: {
            filter: ['a'],
            visit(node, context) {
              if (typeof node.properties.href !== 'string') return;
              for (const [key, value] of Object.entries(
                siteLinkAttributes(node.properties.href),
              )) {
                context.setProperty(node, key, value);
              }
              const existing = node.properties.className;
              const classes = Array.isArray(existing)
                ? existing
                : String(existing ?? '')
                    .split(/\s+/)
                    .filter(Boolean);
              context.setProperty(node, 'className', [
                ...new Set([...classes, 'usa-link', 'cods-link']),
              ]);
            },
          },
        },
      ],
    }),
  },
  vite: { plugins: [codsIcons()], server: { strictPort: true } },
  trailingSlash: 'always',
  build: { format: 'directory' },
});
