import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { StorybookConfig } from '@storybook/html-vite';
import { codsIcons } from '@colorado-digital-service/colorado-design-system/icons/vite';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(dirname, '../../..');

const config: StorybookConfig = {
  framework: '@storybook/html-vite',
  stories: ['../src/**/*.stories.@(js|ts)'],
  addons: ['@storybook/addon-a11y'],
  features: {
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
  },
  viteFinal: async (viteConfig) => {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), codsIcons()];
    viteConfig.css = {
      ...viteConfig.css,
      preprocessorOptions: {
        scss: {
          // Sass module specifiers (`@use 'pkg'`) only resolve via explicit
          // load paths, so point at this workspace's installed dependencies.
          loadPaths: [path.resolve(dirname, '../node_modules')],
        },
      },
    };
    // Preserve :dir() semantics rather than lowering it to ancestor/lang rules.
    // The QA browsers support :dir(), including dir="auto" and LTR overrides.
    viteConfig.build = { ...viteConfig.build, cssTarget: 'esnext' };
    viteConfig.server = {
      ...viteConfig.server,
      fs: {
        ...viteConfig.server?.fs,
        // Story fixtures are imported directly from the governance samples
        // and canonical component directories, both outside this app's root.
        allow: [repoRoot],
      },
    };
    return viteConfig;
  },
};

export default config;
