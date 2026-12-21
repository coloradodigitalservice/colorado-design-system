// @vitest-environment node
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const tokens = 'packages/colorado-design-tokens';
const system = 'packages/colorado-design-system';
const example = 'examples/static-html';

describe('workspace privacy validation', () => {
  let repo: string;

  const check = (path: string) =>
    spawnSync(
      process.execPath,
      ['scripts/check-workspace.mjs', '--workspace', path],
      {
        cwd: repo,
        encoding: 'utf8',
      },
    );

  const setPrivacy = (path: string, value: boolean | undefined) => {
    const file = join(repo, path, 'package.json');
    const manifest = JSON.parse(readFileSync(file, 'utf8'));
    if (value === undefined) delete manifest.private;
    else manifest.private = value;
    writeFileSync(file, JSON.stringify(manifest));
  };

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'cods-workspace-privacy-'));
    for (const file of [
      'scripts/check-workspace.mjs',
      'scripts/release-lib.mjs',
      `${tokens}/package.json`,
      `${system}/package.json`,
      `${example}/package.json`,
    ]) {
      mkdirSync(dirname(join(repo, file)), { recursive: true });
      copyFileSync(join(root, file), join(repo, file));
    }
    for (const [workspace, dependency] of [
      [system, tokens],
      [example, system],
    ] as const) {
      const link = join(
        repo,
        workspace,
        'node_modules/@colorado-digital-service',
        basename(dependency),
      );
      mkdirSync(dirname(link), { recursive: true });
      symlinkSync(resolve(repo, dependency), link, 'dir');
    }
  });

  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it.each([tokens, system])(
    'allows the public release workspace %s',
    (path) => {
      expect(check(path).status).toBe(0);
      setPrivacy(path, true);
      const result = check(path);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('release packages must not be private');
    },
  );

  it('continues to require internal workspaces to be private', () => {
    expect(check(example).status).toBe(0);
    setPrivacy(example, undefined);
    const result = check(example);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('internal workspaces must remain private');
  });
});
