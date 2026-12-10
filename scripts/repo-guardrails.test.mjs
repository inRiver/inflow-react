import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import ts from 'typescript';
import { auditLockfileLicenses, evaluateLicenseExpression } from './license-policy.mjs';

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');

// MUI component subpath defaults can break the library's CJS bundle.
function muiSubpathDefaultImports(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true,
    path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  return source.statements.flatMap((statement) => {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)
      || !statement.moduleSpecifier.text.startsWith('@mui/material/')) return [];
    const clause = statement.importClause;
    if (!clause || clause.isTypeOnly) return [];
    const named = clause.namedBindings;
    const hasNamedDefault = named && ts.isNamedImports(named) && named.elements.some((element) =>
      !element.isTypeOnly && (element.propertyName ?? element.name).text === 'default');
    if (!clause.name && !hasNamedDefault) return [];
    const { line, character } = source.getLineAndCharacterOfPosition(statement.getStart(source));
    return [`${path}:${line + 1}:${character + 1} ${statement.moduleSpecifier.text}`];
  });
}

function librarySources(directory) {
  return readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return librarySources(path);
    return entry.isFile() && /\.tsx?$/.test(entry.name) && !/\.(?:test|spec)\.tsx?$/.test(entry.name)
      ? [path] : [];
  });
}

describe('repository guardrails', () => {
  it('detects only default value imports from MUI material subpaths', () => {
    const source = `
      import SvgIcon from '@mui/material/SvgIcon';
      import Button, { type ButtonProps } from '@mui/material/Button';
      import { default as Input } from '@mui/material/Input';
      import { type default as IconType } from '@mui/material/Icon';
      import type DefaultTheme from '@mui/material/styles';
      import type { default as ButtonType } from '@mui/material/Button';
      import { useDefaultProps } from '@mui/material/DefaultPropsProvider';
      import { type Theme } from '@mui/material/styles';
      import { SvgIcon as NamedIcon } from '@mui/material';
      import Other from '@mui/materiality/Button';
      // import Fake from '@mui/material/Fake';
      const example = "import Fake from '@mui/material/Fake'";
    `;
    assert.deepEqual(muiSubpathDefaultImports('example.ts', source), [
      'example.ts:2:7 @mui/material/SvgIcon',
      'example.ts:3:7 @mui/material/Button',
      'example.ts:4:7 @mui/material/Input',
    ]);
  });

  it('avoids MUI material subpath default value imports in shipped library sources', () => {
    const files = ['src/index.ts', ...[
      'src/theme', 'src/providers', 'src/components/themed', 'src/datetime', 'src/ag-grid',
    ].flatMap(librarySources)];
    const violations = files.flatMap((file) => muiSubpathDefaultImports(file, read(file)));
    assert.deepEqual(violations, [], `Use named imports from @mui/material for CJS compatibility:\n${violations.join('\n')}`);
  });

  it('points every CODEOWNERS rule at an existing path and a valid owner', () => {
    const owner = /^@[\w.-]+(\/[\w.-]+)?$|^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    const rules = read('.github/CODEOWNERS')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));
    assert.ok(rules.length > 0, 'CODEOWNERS has no rules');

    for (const rule of rules) {
      const [pattern, ...owners] = rule.split(/\s+/);
      assert.ok(owners.length > 0 && owners.every((name) => owner.test(name)), `${pattern} has no valid owner`);
      assert.ok(existsSync(join(root, pattern.replace(/^\//, ''))), `${pattern} matches nothing`);
    }
  });

  it('documents only npm scripts that exist', () => {
    const { scripts } = JSON.parse(read('package.json'));
    for (const file of ['AGENTS.md', 'docs/CONTRIBUTING.md', '.github/pull_request_template.md']) {
      for (const [, run, shorthand] of read(file).matchAll(/npm run ([\w:-]+)|npm (test|start)\b/g)) {
        const name = run ?? shorthand;
        assert.ok(name in scripts, `${file} mentions "npm ${name}", which package.json does not define`);
      }
    }
  });
});

function createFixture({
  manifest: manifestOverrides = {},
  rootLock: rootLockOverrides = {},
  packages: extraPackages = {},
} = {}) {
  const baseDeps = {
    dependencies: { '@emotion/cache': '^11.14.0' },
    devDependencies: { '@mui/icons-material': '^9.6.0', 'axe-core': '^4.14.0', 'caniuse-lite': '^1.0.0' },
    peerDependencies: { '@mui/material': '>=9.0.0 <10.0.0' },
    peerDependenciesMeta: {},
  };
  const manifest = {
    name: '@inriver/inflow-react',
    version: '4.0.0',
    license: 'MIT',
    ...baseDeps,
    ...manifestOverrides,
  };
  const rootLock = {
    name: '@inriver/inflow-react',
    version: '4.0.0',
    license: 'MIT',
    ...baseDeps,
    ...rootLockOverrides,
  };
  const packages = {
    '': rootLock,
    'node_modules/@emotion/cache': { version: '11.14.0', license: 'MIT' },
    'node_modules/@mui/icons-material': { version: '9.6.0', license: 'MIT', dev: true },
    'node_modules/@mui/material': { version: '9.6.0', license: 'MIT', dev: true },
    'node_modules/axe-core': { version: '4.14.0', license: 'MPL-2.0', dev: true },
    'node_modules/caniuse-lite': { version: '1.0.0', license: 'CC-BY-4.0', dev: true },
    ...extraPackages,
  };
  return {
    manifest,
    lockfile: { lockfileVersion: 3, packages },
  };
}

describe('dependency license guardrails', () => {
  it('evaluates allowlisted, disallowed, compound SPDX, and malformed license expressions', () => {
    for (const id of ['MIT', 'MIT-0', 'Apache-2.0', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'BlueOak-1.0.0', 'CC0-1.0']) {
      assert.deepEqual(evaluateLicenseExpression(id), { allowed: true });
    }

    assert.equal(evaluateLicenseExpression('MIT OR GPL-3.0-only').allowed, true);
    assert.equal(evaluateLicenseExpression('MIT OR GPL-1.0-only').allowed, true);
    assert.equal(evaluateLicenseExpression('MIT OR GPL-2.0+').allowed, true);
    assert.equal(evaluateLicenseExpression('MIT OR AGPL-3.0-or-later').allowed, true);
    assert.equal(evaluateLicenseExpression('(MIT OR GPL-2.0-only) AND ISC').allowed, true);
    // AND binds tighter than OR: MIT OR (Apache-2.0 AND GPL-3.0-only)
    assert.equal(evaluateLicenseExpression('MIT OR Apache-2.0 AND GPL-3.0-only').allowed, true);

    for (const rejected of [
      'GPL-3.0-only',
      'GPL-3.0-or-later',
      'GPL-2.0+',
      'AGPL-3.0-only',
      'MIT AND GPL-3.0-only',
      'MIT AND GPL-2.0+',
      '(MIT OR Apache-2.0) AND GPL-3.0-only',
      'MIT OR Custom-1.0',
      'MIT OR GPL-2.1-only',
      'MIT+',
      'Proprietary',
      'UNLICENSED',
      'SEE LICENSE IN LICENSE.md',
      'MIT WITH Classpath-exception-2.0',
      '',
      '   ',
      null,
      undefined,
      { type: 'MIT' },
      'MIT )',
      '(MIT',
      'MIT AND',
      'MIT ISC',
    ]) {
      assert.equal(evaluateLicenseExpression(rejected).allowed, false, `expected ${JSON.stringify(rejected)} to be rejected`);
    }
  });

  it('allows reviewed MPL-2.0 and CC-BY-4.0 exceptions only when dev-only and unreachable from consumer-facing deps', () => {
    const clean = createFixture();
    assert.deepEqual(auditLockfileLicenses(clean.manifest, clean.lockfile), []);

    // Unreviewed MPL-2.0 or CC-BY-4.0 dev packages fail
    const unreviewed = createFixture({
      packages: {
        'node_modules/some-mpl-tool': { version: '1.0.0', license: 'MPL-2.0', dev: true },
        'node_modules/some-cc-by-tool': { version: '1.0.0', license: 'CC-BY-4.0', dev: true },
      },
    });
    const unreviewedErrors = auditLockfileLicenses(unreviewed.manifest, unreviewed.lockfile);
    assert.equal(unreviewedErrors.length, 2);
    assert.match(unreviewedErrors[0], /node_modules\/some-cc-by-tool.*CC-BY-4\.0/);
    assert.match(unreviewedErrors[1], /node_modules\/some-mpl-tool.*MPL-2\.0/);

    // Same reviewed packages fail if shipped without dev: true, as optional dependency, optional peer, or reachable from bundled/peer deps
    for (const [label, fixture] of [
      ['axe-core as runtime dependency', createFixture({
        manifest: { dependencies: { '@emotion/cache': '^11.14.0', 'axe-core': '^4.14.0' } },
        rootLock: { dependencies: { '@emotion/cache': '^11.14.0', 'axe-core': '^4.14.0' } },
        packages: { 'node_modules/axe-core': { version: '4.14.0', license: 'MPL-2.0' } },
      })],
      ['axe-core as optional dependency', createFixture({
        manifest: { optionalDependencies: { 'axe-core': '^4.14.0' } },
        rootLock: { optionalDependencies: { 'axe-core': '^4.14.0' } },
        packages: { 'node_modules/axe-core': { version: '4.14.0', license: 'MPL-2.0', optional: true } },
      })],
      ['axe-core as optional peer also in devDependencies', createFixture({
        manifest: {
          peerDependencies: { '@mui/material': '>=9.0.0 <10.0.0', 'axe-core': '^4.14.0' },
          peerDependenciesMeta: { 'axe-core': { optional: true } },
        },
        rootLock: {
          peerDependencies: { '@mui/material': '>=9.0.0 <10.0.0', 'axe-core': '^4.14.0' },
          peerDependenciesMeta: { 'axe-core': { optional: true } },
        },
      })],
      ['axe-core reachable from bundled dev package despite dev: true', createFixture({
        packages: {
          'node_modules/@mui/icons-material': {
            version: '9.6.0',
            license: 'MIT',
            dev: true,
            dependencies: { 'axe-core': '^4.14.0' },
          },
        },
      })],
      ['axe-core reachable from aliased bundled dev package despite dev: true', createFixture({
        packages: {
          'node_modules/icons-alias': {
            name: '@mui/icons-material',
            version: '9.6.0',
            license: 'MIT',
            dev: true,
            dependencies: { 'axe-core': '^4.14.0' },
          },
        },
      })],
      ['caniuse-lite reachable from transitive nested bundled package despite dev: true', createFixture({
        packages: {
          'node_modules/some-wrapper': {
            version: '1.0.0',
            license: 'MIT',
            dev: true,
            dependencies: { '@mui/icons-material': '^9.6.0' },
          },
          'node_modules/some-wrapper/node_modules/@mui/icons-material': {
            version: '9.6.0',
            license: 'MIT',
            dev: true,
            dependencies: { 'caniuse-lite': '^1.0.0' },
          },
        },
      })],
      ['caniuse-lite reachable from peer dependency despite dev: true', createFixture({
        packages: {
          'node_modules/@mui/material': {
            version: '9.6.0',
            license: 'MIT',
            dev: true,
            dependencies: { 'caniuse-lite': '^1.0.0' },
          },
        },
      })],
      ['caniuse-lite missing dev: true flag', createFixture({
        packages: {
          'node_modules/caniuse-lite': { version: '1.0.0', license: 'CC-BY-4.0', devOptional: true },
        },
      })],
    ]) {
      const errors = auditLockfileLicenses(fixture.manifest, fixture.lockfile);
      assert.ok(errors.length > 0, `expected failure for ${label}`);
      assert.match(errors[0], /\[consumer-facing\].*tooling exception is dev-only/);
    }
  });

  it('catches stale root maps, missing direct records, prohibited MUI aliases, link records, and nested/optional missing licenses', () => {
    const stale = createFixture({
      manifest: { dependencies: { '@emotion/cache': '^11.14.0', extra: '^1.0.0' } },
    });
    const staleErrors = auditLockfileLicenses(stale.manifest, stale.lockfile);
    assert.ok(staleErrors.some((msg) => msg.includes('root dependencies does not match package.json')));
    assert.ok(staleErrors.some((msg) => msg.includes('direct dependencies entry "extra" is missing')));

    const missingOptionalPeer = createFixture({
      manifest: {
        peerDependencies: { '@mui/material': '>=9.0.0 <10.0.0', 'missing-peer': '^1.0.0' },
        peerDependenciesMeta: { 'missing-peer': { optional: true } },
      },
      rootLock: {
        peerDependencies: { '@mui/material': '>=9.0.0 <10.0.0', 'missing-peer': '^1.0.0' },
        peerDependenciesMeta: { 'missing-peer': { optional: true } },
      },
    });
    assert.ok(
      auditLockfileLicenses(missingOptionalPeer.manifest, missingOptionalPeer.lockfile)
        .some((msg) => msg.includes('direct peerDependencies entry "missing-peer" is missing')),
    );

    const aliasedProhibited = createFixture({
      packages: {
        'node_modules/safe-name': {
          name: '@mui/x-date-pickers-pro',
          version: '9.18.0',
          license: 'MIT',
          dev: true,
        },
      },
    });
    assert.ok(
      auditLockfileLicenses(aliasedProhibited.manifest, aliasedProhibited.lockfile)
        .some((msg) => msg.includes('prohibited commercial/proprietary package "@mui/x-date-pickers-pro"')),
    );

    const linked = createFixture({
      packages: {
        'node_modules/local-pkg': { resolved: '../local-pkg', link: true },
      },
    });
    assert.ok(
      auditLockfileLicenses(linked.manifest, linked.lockfile)
        .some((msg) => msg.includes('unsupported link/workspace lockfile record')),
    );

    const nestedAndPlatformMissing = createFixture({
      packages: {
        'node_modules/foo/node_modules/bar': { version: '1.0.0', dev: true },
        'node_modules/platform-opt': { version: '1.0.0', dev: true, optional: true },
      },
    });
    const missingErrors = auditLockfileLicenses(nestedAndPlatformMissing.manifest, nestedAndPlatformMissing.lockfile);
    assert.equal(missingErrors.length, 2);
    assert.match(missingErrors[0], /node_modules\/foo\/node_modules\/bar.*license: <missing>/);
    assert.match(missingErrors[1], /node_modules\/platform-opt.*license: <missing>/);
  });

  it('keeps all package.json and package-lock.json dependencies MIT-compatible', () => {
    const manifest = JSON.parse(read('package.json'));
    const lockfile = JSON.parse(read('package-lock.json'));
    const violations = auditLockfileLicenses(manifest, lockfile);
    assert.deepEqual(violations, [], `Non-MIT-compatible or unreviewed dependency licenses:\n${violations.join('\n')}`);
  });
});
