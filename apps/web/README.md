# Colorado Design System documentation

This private Astro workspace is the static documentation site for the Colorado Design System. The approved monorepo path is `apps/web` (the accepted architecture memo calls it `apps/docs`; see ADR-001).

## Run locally

From the repository root, install dependencies and start the documentation site:

```sh
pnpm install --frozen-lockfile
pnpm dev:web
```

The root command builds and watches shared package dependencies, then starts Astro. Use `pnpm dev` to also start Storybook. Astro prints the local URL (`http://127.0.0.1:4321/`). Stop the server with Ctrl+C. To inspect the production build instead, run `pnpm --filter @cods-internal/web build` followed by `pnpm --filter @cods-internal/web preview`.

## Build and preview

From a clean checkout, use the repository's pinned Node and pnpm versions:

```sh
pnpm install --frozen-lockfile
pnpm --filter @cods-internal/web build
```

The deployable artifact is `apps/web/dist`. It contains HTML and assets only; no Node runtime or Astro adapter is needed. `pnpm --filter @cods-internal/web check` checks Astro/TypeScript diagnostics. `pnpm check` runs the repository checks and builds all workspaces in dependency order.

The local preview command is not required for deployment.

## Preview deployment

Configure the approved static host to install at the repository root with `pnpm install --frozen-lockfile`, build with `pnpm build`, and publish `apps/web/dist`. Enable per-branch or per-pull-request preview deployments in the host. Point the preview URL at the `dist` artifact; do not configure a production Node server or SSR adapter. Hosting and a domain outside GitHub are not provisioned yet; they will be arranged closer to launch.

Documentation entries live in `src/content/docs/*.md`. Each entry requires `title`, `description`, `navLabel`, and `order` frontmatter. The collection schema checks these at build time; navigation and static routes are generated from the same entries. Site shell styles live in `src/styles/site.css` and consume generated tokens. Component styles remain in the design-system package for future component examples.

On component pages and the Color, Elevation, Focus States, Grids and Spacing,
Icon, Logos, and Radius foundation pages, the “On this page” navigation links
to main section headings. It sits to the right of the article on desktop,
above it on tablets, and is hidden on phones.

The header, documentation content, and site footer share a fluid container capped
at 80rem (1280px), including token-based 32px side gutters, matching the website
mockup. Documentation examples use the available
content column instead of a prose-width cap. `BaseLayout.astro` loads package
styles once and renders `SiteFooter.astro`, a static Compact footer with
contact links, State policy links, and the current development release.
The unavailable Google Space link is omitted rather than published as a placeholder.
The Footer documentation page also previews the canonical Full and Compact
fixtures; only its Full preview needs controller initialization.
