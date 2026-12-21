import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
} from 'node:fs';
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
} from 'node:path';

const RELEASE_VERSION = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;

export const STATUS_NOTICE =
  'This is a `0.x` development release, not a supported release. Markup, tokens, CSS custom properties, controller APIs, fixtures, and package boundaries may change between releases without a migration path.';

export const USWDS_ATTRIBUTION =
  'CoDS incorporates components and styles from the U.S. Web Design System (USWDS), maintained by the General Services Administration. USWDS is a public-domain design system for U.S. federal government websites and applications. See https://designsystem.digital.gov/ for more information.';

export function isReleaseVersion(version) {
  return (
    typeof version === 'string' &&
    RELEASE_VERSION.test(version) &&
    version !== '0.0.0'
  );
}

export function versionFromTag(tag) {
  const version = tag.slice(1);
  if (!tag.startsWith('v') || !isReleaseVersion(version)) {
    throw new Error(
      `"${tag}" is not a release tag (expected vMAJOR.MINOR.PATCH, above 0.0.0)`,
    );
  }
  return version;
}

// Pre-1.0 versions are the development channel; 1.0 and later are supported releases.
export function releaseChannel(version) {
  return version.startsWith('0.') ? 'development' : 'supported';
}

export function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

export function verifyBrowserImport(cwd) {
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `
        import { JSDOM } from ${JSON.stringify(import.meta.resolve('jsdom'))};
        const dom = new JSDOM('<!doctype html><html><body></body></html>');
        globalThis.window = dom.window;
        globalThis.document = dom.window.document;
        try {
          await import('@colorado-digital-service/colorado-design-system');
        } finally {
          dom.window.close();
        }
      `,
    ],
    { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
}

// Resolves symlinks in the deepest existing ancestor so a link cannot hide the repository root.
function realResolve(path) {
  const absolute = resolve(path);
  const missing = [];
  let current = absolute;
  while (!existsSync(current)) {
    missing.unshift(basename(current));
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return join(realpathSync(current), ...missing);
}

// The release script deletes its output directory, so refuse anything that is not clearly disposable.
export function assertSafeOutputDir(out, root) {
  const target = realResolve(out);
  const repo = realResolve(root);
  const fromTarget = relative(target, repo);
  if (
    fromTarget === '' ||
    (!fromTarget.startsWith('..') && !isAbsolute(fromTarget))
  ) {
    throw new Error(
      `Refusing --out ${out}: it is the repository root or contains it`,
    );
  }
  const fromGit = relative(join(repo, '.git'), target);
  if (fromGit === '' || (!fromGit.startsWith('..') && !isAbsolute(fromGit))) {
    throw new Error(`Refusing --out ${out}: it is inside .git`);
  }
  if (!existsSync(target)) return;
  if (!statSync(target).isDirectory()) {
    throw new Error(`Refusing --out ${out}: it is not a directory`);
  }
  const entries = readdirSync(target);
  if (entries.length > 0 && !entries.includes('release-manifest.json')) {
    throw new Error(
      `Refusing --out ${out}: it is not empty and is not a previous release output`,
    );
  }
}

// `requires` lists dependency names that must appear in the SBOM (for example bundled USWDS).
export function validateSbom(sbom, { name, version, requires = [] }) {
  if (sbom.bomFormat !== 'CycloneDX') {
    throw new Error(`SBOM for ${name} is not CycloneDX`);
  }
  const expected = `pkg:npm/${name.replace('@', '%40')}@${version}`;
  if (sbom.metadata?.component?.purl !== expected) {
    throw new Error(
      `SBOM root is ${sbom.metadata?.component?.purl}, expected ${expected}`,
    );
  }
  const present = new Set((sbom.components ?? []).map((c) => c.name));
  for (const dependency of requires) {
    if (!present.has(dependency)) {
      throw new Error(`SBOM for ${name} does not list ${dependency}`);
    }
  }
}

// Changesets writes "## <version>" headings into each package's CHANGELOG.md.
export function versionSection(markdown, version) {
  const lines = markdown.split('\n');
  const start = lines.findIndex((line) => line.trim() === `## ${version}`);
  if (start === -1) return null;
  const end = lines.findIndex((line, i) => i > start && /^## /.test(line));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim();
}

export function changeEntries(section) {
  const entries = [];
  for (const line of section.split('\n')) {
    if (/^- /.test(line)) entries.push(line);
    else if (entries.length > 0 && /^\s+\S/.test(line)) {
      entries[entries.length - 1] += `\n${line}`;
    }
  }
  return entries.filter((entry) => !entry.startsWith('- Updated dependencies'));
}

export function mergeEntries(sections) {
  return [...new Set(sections.flatMap(changeEntries))];
}

export function isBreaking(entry) {
  return /\bBREAKING:/.test(entry);
}

export function accessibilityLines(components) {
  if (components.length === 0) {
    return [
      'No components ship in this release; no accessibility evidence applies yet.',
    ];
  }
  return [
    '| Component | Maturity | Evidence file |',
    '| --- | --- | --- |',
    ...components.map(
      ({ name, maturity, evidence }) =>
        `| ${name} | ${maturity} | ${evidence ? 'present' : 'missing'} |`,
    ),
    '',
    'Evidence presence only. Screen-reader findings and `stable` sign-off come from people, not this workflow.',
  ];
}

export function buildChangelog({
  version,
  tag,
  commit,
  date,
  entries,
  commits,
  previousTag,
  components,
}) {
  const development = releaseChannel(version) === 'development';
  const breaking = entries.filter(isBreaking);
  const other = entries.filter((entry) => !isBreaking(entry));
  const lines = [
    `# Colorado Design System ${version}`,
    '',
    ...(development ? [`> **Development release.** ${STATUS_NOTICE}`, ''] : []),
    `- Tag: \`${tag}\``,
    `- Commit: \`${commit}\``,
    `- Date: ${date}`,
    '',
    '## Known breaking changes',
    '',
    ...(breaking.length > 0
      ? breaking
      : [
          development
            ? 'None recorded. Treat every change in this series as potentially breaking.'
            : 'None recorded.',
        ]),
    '',
    '## Other changes',
    '',
    ...(other.length > 0 ? other : ['None.']),
    '',
    `## Commits${previousTag ? ` since ${previousTag}` : ''}`,
    '',
    ...(commits.length > 0 ? commits.map((c) => `- ${c}`) : ['None.']),
    '',
    '## Accessibility evidence status',
    '',
    ...accessibilityLines(components),
    '',
    '## Attribution',
    '',
    USWDS_ATTRIBUTION,
    '',
  ];
  return lines.join('\n');
}

export function formatChecksums(files) {
  return `${[...files]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ name, sha256: hash }) => `${hash}  ${name}`)
    .join('\n')}\n`;
}

export function buildManifest({
  version,
  tag,
  commit,
  date,
  repository,
  toolchain,
  uswds,
  packages,
  files,
  components,
  docsVersionVerified,
}) {
  return {
    schemaVersion: 1,
    release: {
      version,
      tag,
      channel: releaseChannel(version),
      stable: releaseChannel(version) === 'supported',
    },
    source: { repository, commit, committedAt: date },
    toolchain,
    dependencies: { uswds },
    packages,
    files,
    documentation: { version, verified: docsVersionVerified },
    accessibility: {
      components,
      note: 'Evidence presence only; stable sign-off is a human decision.',
    },
  };
}
