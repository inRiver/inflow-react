export const ALLOWED_PERMISSIVE_LICENSES = new Set([
  'MIT',
  'MIT-0',
  'Apache-2.0',
  'ISC',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'BlueOak-1.0.0',
  'CC0-1.0',
]);

// Known copyleft/non-permissive SPDX identifiers recognized during OR/AND evaluation.
// Any identifier outside ALLOWED_PERMISSIVE_LICENSES and DISALLOWED_KNOWN_LICENSES is treated as
// unknown/custom and always fails, even inside an OR expression.
export const DISALLOWED_KNOWN_LICENSES = new Set([
  'GPL-1.0',
  'GPL-1.0-only',
  'GPL-1.0-or-later',
  'GPL-1.0+',
  'GPL-2.0',
  'GPL-2.0-only',
  'GPL-2.0-or-later',
  'GPL-2.0+',
  'GPL-3.0',
  'GPL-3.0-only',
  'GPL-3.0-or-later',
  'GPL-3.0+',
  'LGPL-2.0',
  'LGPL-2.0-only',
  'LGPL-2.0-or-later',
  'LGPL-2.0+',
  'LGPL-2.1',
  'LGPL-2.1-only',
  'LGPL-2.1-or-later',
  'LGPL-2.1+',
  'LGPL-3.0',
  'LGPL-3.0-only',
  'LGPL-3.0-or-later',
  'LGPL-3.0+',
  'AGPL-1.0',
  'AGPL-1.0-only',
  'AGPL-1.0-or-later',
  'AGPL-1.0+',
  'AGPL-3.0',
  'AGPL-3.0-only',
  'AGPL-3.0-or-later',
  'AGPL-3.0+',
  'MPL-2.0',
  'CC-BY-4.0',
  'EPL-1.0',
  'EPL-2.0',
  'CDDL-1.0',
  'CPAL-1.0',
  'EUPL-1.1',
  'EUPL-1.2',
  'OSL-3.0',
  'QPL-1.0',
  'SSPL-1.0',
]);

// Commercial/proprietary packages prohibited regardless of declared metadata.
export const PROHIBITED_PACKAGES = new Set([
  '@mui/x-date-pickers-pro',
  '@mui/x-date-pickers-premium',
  '@mui/x-license',
]);

// DevDependencies whose code is bundled into the published library artifact.
export const BUNDLED_DEV_PACKAGES = new Set([
  '@mui/icons-material',
]);

// Narrow, reviewed dev/build-only exceptions (must match exact lock path, package name, dev: true,
// and must not be reachable from any consumer-facing seed).
export const REVIEWED_DEV_TOOLING_EXCEPTIONS = new Map([
  ['node_modules/axe-core', { packageName: 'axe-core', license: 'MPL-2.0' }],
  ['node_modules/lightningcss', { packageName: 'lightningcss', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-android-arm64', { packageName: 'lightningcss-android-arm64', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-darwin-arm64', { packageName: 'lightningcss-darwin-arm64', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-darwin-x64', { packageName: 'lightningcss-darwin-x64', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-freebsd-x64', { packageName: 'lightningcss-freebsd-x64', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-linux-arm-gnueabihf', { packageName: 'lightningcss-linux-arm-gnueabihf', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-linux-arm64-gnu', { packageName: 'lightningcss-linux-arm64-gnu', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-linux-arm64-musl', { packageName: 'lightningcss-linux-arm64-musl', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-linux-x64-gnu', { packageName: 'lightningcss-linux-x64-gnu', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-linux-x64-musl', { packageName: 'lightningcss-linux-x64-musl', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-win32-arm64-msvc', { packageName: 'lightningcss-win32-arm64-msvc', license: 'MPL-2.0' }],
  ['node_modules/lightningcss-win32-x64-msvc', { packageName: 'lightningcss-win32-x64-msvc', license: 'MPL-2.0' }],
  ['node_modules/caniuse-lite', { packageName: 'caniuse-lite', license: 'CC-BY-4.0' }],
]);

const ROOT_DEPENDENCY_MAPS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
  'peerDependenciesMeta',
];

const PACKAGE_SEGMENT_RE = /^(@[^/]+\/[^/]+|[^@/][^/]*)$/;
const SPDX_ID_RE = /^[A-Za-z0-9][A-Za-z0-9.-]*\+?$/;

function tokenizeSpdx(input) {
  const tokens = [];
  let index = 0;
  while (index < input.length) {
    const ch = input[index];
    if (/\s/.test(ch)) {
      index++;
      continue;
    }
    if (ch === '(' || ch === ')') {
      tokens.push({ type: ch, value: ch });
      index++;
      continue;
    }
    let end = index;
    while (end < input.length && !/[\s()]/.test(input[end])) {
      end++;
    }
    const word = input.slice(index, end);
    if (word === 'AND' || word === 'OR') {
      tokens.push({ type: word, value: word });
    } else if (word === 'WITH') {
      return { error: 'unsupported SPDX "WITH" exception syntax' };
    } else if (!SPDX_ID_RE.test(word)) {
      return { error: `invalid SPDX token "${word}"` };
    } else {
      tokens.push({ type: 'ID', value: word });
    }
    index = end;
  }
  return { tokens };
}

function combineAnd(left, right) {
  if (left === 'unknown' || right === 'unknown') return 'unknown';
  return left === 'allowed' && right === 'allowed' ? 'allowed' : 'disallowed';
}

function combineOr(left, right) {
  if (left === 'unknown' || right === 'unknown') return 'unknown';
  return left === 'allowed' || right === 'allowed' ? 'allowed' : 'disallowed';
}

/**
 * Evaluates a license string against the allowed permissive set and an optional
 * per-record allowed exception license. Supports a subset of SPDX expressions:
 * exact IDs, parentheses, and `AND` (higher precedence) / `OR` operators.
 */
export function evaluateLicenseExpression(rawLicense, extraAllowedLicense = null) {
  if (typeof rawLicense !== 'string') {
    return { allowed: false, reason: 'missing or non-string license metadata' };
  }
  const trimmed = rawLicense.trim();
  if (!trimmed) {
    return { allowed: false, reason: 'blank license metadata' };
  }
  if (/^SEE\s+LICENSE\s+IN\b/i.test(trimmed)) {
    return { allowed: false, reason: `custom file license reference "${trimmed}" requires maintainer review` };
  }
  if (trimmed.toUpperCase() === 'UNLICENSED') {
    return { allowed: false, reason: 'UNLICENSED package is not MIT-compatible' };
  }

  const tokenized = tokenizeSpdx(trimmed);
  if (tokenized.error) {
    return { allowed: false, reason: `${tokenized.error} in "${trimmed}"` };
  }
  const { tokens } = tokenized;
  if (tokens.length === 0) {
    return { allowed: false, reason: 'blank license metadata' };
  }

  let cursor = 0;
  const peek = () => tokens[cursor];
  const consume = () => tokens[cursor++];
  const unknownIds = [];
  const disallowedIds = [];

  const classifyId = (id) => {
    if (ALLOWED_PERMISSIVE_LICENSES.has(id) || (extraAllowedLicense && id === extraAllowedLicense)) {
      return 'allowed';
    }
    if (DISALLOWED_KNOWN_LICENSES.has(id)) {
      disallowedIds.push(id);
      return 'disallowed';
    }
    unknownIds.push(id);
    return 'unknown';
  };

  function parseOr() {
    let value = parseAnd();
    while (peek()?.type === 'OR') {
      consume();
      const rhs = parseAnd();
      value = combineOr(value, rhs);
    }
    return value;
  }

  function parseAnd() {
    let value = parsePrimary();
    while (peek()?.type === 'AND') {
      consume();
      const rhs = parsePrimary();
      value = combineAnd(value, rhs);
    }
    return value;
  }

  function parsePrimary() {
    const token = peek();
    if (!token) {
      throw new Error(`malformed SPDX expression "${trimmed}": unexpected end of input`);
    }
    if (token.type === '(') {
      consume();
      const inner = parseOr();
      if (peek()?.type !== ')') {
        throw new Error(`malformed SPDX expression "${trimmed}": missing closing ")"`);
      }
      consume();
      return inner;
    }
    if (token.type === 'ID') {
      consume();
      return classifyId(token.value);
    }
    throw new Error(`malformed SPDX expression "${trimmed}": unexpected "${token.value}"`);
  }

  let verdict;
  try {
    verdict = parseOr();
    if (cursor < tokens.length) {
      throw new Error(`malformed SPDX expression "${trimmed}": unexpected trailing "${tokens[cursor].value}"`);
    }
  } catch (error) {
    return { allowed: false, reason: error.message };
  }

  if (verdict === 'allowed') {
    return { allowed: true };
  }
  if (unknownIds.length > 0) {
    return {
      allowed: false,
      reason: `unrecognized/custom license identifier(s): ${[...new Set(unknownIds)].join(', ')}`,
    };
  }
  return {
    allowed: false,
    reason: `disallowed license (${[...new Set(disallowedIds)].join(', ')})`,
  };
}

export function parseLockPath(lockPath) {
  if (typeof lockPath !== 'string' || !lockPath.startsWith('node_modules/')) {
    return null;
  }
  const segments = lockPath.split('/node_modules/');
  segments[0] = segments[0].slice('node_modules/'.length);
  if (segments.some((segment) => !PACKAGE_SEGMENT_RE.test(segment))) {
    return null;
  }
  return segments;
}

export function resolveInLock(packages, fromPath, depName) {
  let parts = [];
  if (fromPath !== '') {
    parts = parseLockPath(fromPath);
    if (!parts) return null;
  }
  for (let i = parts.length; i >= 0; i--) {
    const prefix = parts.slice(0, i).map((part) => `node_modules/${part}`).join('/');
    const candidate = prefix ? `${prefix}/node_modules/${depName}` : `node_modules/${depName}`;
    if (Object.hasOwn(packages, candidate)) {
      return candidate;
    }
  }
  return null;
}

function canonicalizeValue(value) {
  if (value === undefined) return {};
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return value;
  const sorted = {};
  for (const key of Object.keys(value).sort()) {
    sorted[key] = canonicalizeValue(value[key]);
  }
  return sorted;
}

function collectConsumerFacingPaths(packages, manifest, structuralErrors) {
  const seeds = new Set();

  for (const mapName of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
    const map = manifest[mapName] ?? {};
    for (const depName of Object.keys(map)) {
      const target = resolveInLock(packages, '', depName);
      if (target) seeds.add(target);
    }
  }

  for (const [lockPath, entry] of Object.entries(packages)) {
    if (lockPath === '' || !entry || typeof entry !== 'object') continue;
    const segments = parseLockPath(lockPath);
    const installName = segments ? segments[segments.length - 1] : null;
    const isBundledDev =
      (installName && BUNDLED_DEV_PACKAGES.has(installName)) ||
      (typeof entry.name === 'string' && BUNDLED_DEV_PACKAGES.has(entry.name));
    if (entry.dev !== true || isBundledDev) {
      seeds.add(lockPath);
    }
  }

  const visited = new Set();
  const queue = [...seeds];
  while (queue.length > 0) {
    const currentPath = queue.shift();
    if (visited.has(currentPath)) continue;
    visited.add(currentPath);

    const entry = packages[currentPath];
    if (!entry || typeof entry !== 'object') continue;

    for (const depName of Object.keys(entry.dependencies ?? {})) {
      const target = resolveInLock(packages, currentPath, depName);
      if (!target) {
        structuralErrors.push(`[consumer-facing] ${currentPath}: missing lockfile entry for dependency "${depName}"`);
      } else if (!visited.has(target)) {
        queue.push(target);
      }
    }

    for (const depName of Object.keys(entry.optionalDependencies ?? {})) {
      const target = resolveInLock(packages, currentPath, depName);
      if (target && !visited.has(target)) {
        queue.push(target);
      }
    }

    for (const depName of Object.keys(entry.peerDependencies ?? {})) {
      const target = resolveInLock(packages, currentPath, depName);
      const isOptionalPeer = entry.peerDependenciesMeta?.[depName]?.optional === true;
      if (!target) {
        if (!isOptionalPeer) {
          structuralErrors.push(`[consumer-facing] ${currentPath}: missing lockfile entry for peerDependency "${depName}"`);
        }
      } else if (!visited.has(target)) {
        queue.push(target);
      }
    }
  }

  return visited;
}

/**
 * Audits `package.json` and lockfile v3 `package-lock.json` for MIT-compatible licenses.
 * Returns an array of sorted diagnostic strings (empty when compliant).
 */
export function auditLockfileLicenses(manifest, lockfile) {
  const diagnostics = [];

  if (!manifest || typeof manifest !== 'object') {
    return ['package.json is missing or not an object'];
  }
  if (!lockfile || typeof lockfile !== 'object') {
    return ['package-lock.json is missing or not an object'];
  }
  if (lockfile.lockfileVersion !== 3) {
    return [`package-lock.json must use lockfileVersion 3 (found ${String(lockfile.lockfileVersion)})`];
  }
  if (!lockfile.packages || typeof lockfile.packages !== 'object' || !lockfile.packages['']) {
    return ['package-lock.json must contain packages[""]'];
  }

  const packages = lockfile.packages;
  const rootLock = packages[''];

  if (manifest.license !== 'MIT') {
    diagnostics.push(`package.json license must be "MIT" (found ${JSON.stringify(manifest.license)})`);
  }
  if (rootLock.license !== 'MIT') {
    diagnostics.push(`package-lock.json root license must be "MIT" (found ${JSON.stringify(rootLock.license)})`);
  }

  for (const mapName of ROOT_DEPENDENCY_MAPS) {
    const manifestMap = canonicalizeValue(manifest[mapName]);
    const lockMap = canonicalizeValue(rootLock[mapName]);
    if (JSON.stringify(manifestMap) !== JSON.stringify(lockMap)) {
      diagnostics.push(`package-lock.json root ${mapName} does not match package.json; run npm install to sync`);
    }
  }

  for (const mapName of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
    for (const depName of Object.keys(manifest[mapName] ?? {})) {
      const directPath = `node_modules/${depName}`;
      if (!Object.hasOwn(packages, directPath)) {
        diagnostics.push(`direct ${mapName} entry "${depName}" is missing from package-lock.json at ${directPath}`);
      }
    }
  }

  const consumerFacingPaths = collectConsumerFacingPaths(packages, manifest, diagnostics);

  const lockDiagnostics = [];
  for (const lockPath of Object.keys(packages).sort()) {
    if (lockPath === '') continue;
    const entry = packages[lockPath];
    const segments = parseLockPath(lockPath);
    const installName = segments ? segments[segments.length - 1] : lockPath;
    const identity = entry?.name && entry.name !== installName
      ? `${installName} -> ${entry.name}`
      : installName;
    const version = entry?.version ? `@${entry.version}` : '';
    const rawLicense = typeof entry?.license === 'string' && entry.license.trim()
      ? entry.license.trim()
      : '<missing>';
    const isConsumerFacing = consumerFacingPaths.has(lockPath);
    const scope = isConsumerFacing ? 'consumer-facing' : 'dev-only';

    const formatError = (reason) =>
      `[${scope}] ${lockPath} (${identity}${version}, license: ${rawLicense}): ${reason}; ask the maintainer before introducing non-MIT-compatible dependencies`;

    if (!entry || typeof entry !== 'object') {
      lockDiagnostics.push(formatError('invalid lockfile record'));
      continue;
    }
    if (!segments) {
      lockDiagnostics.push(formatError('unsupported non-node_modules lockfile path'));
      continue;
    }
    if (entry.link === true) {
      lockDiagnostics.push(formatError('unsupported link/workspace lockfile record'));
      continue;
    }

    const identities = entry.name ? [installName, entry.name] : [installName];
    const prohibitedHit = identities.find((name) => PROHIBITED_PACKAGES.has(name));
    if (prohibitedHit) {
      lockDiagnostics.push(formatError(`prohibited commercial/proprietary package "${prohibitedHit}"`));
      continue;
    }

    const exception = REVIEWED_DEV_TOOLING_EXCEPTIONS.get(lockPath);
    const exceptionEligible = Boolean(
      exception &&
      installName === exception.packageName &&
      (!entry.name || entry.name === exception.packageName) &&
      entry.dev === true &&
      !isConsumerFacing,
    );

    const evaluation = evaluateLicenseExpression(
      entry.license,
      exceptionEligible ? exception.license : null,
    );
    if (!evaluation.allowed) {
      const hint = exception && !exceptionEligible
        ? `${evaluation.reason} (tooling exception is dev-only and requires dev: true outside consumer-facing dependency paths)`
        : evaluation.reason;
      lockDiagnostics.push(formatError(hint));
    }
  }

  return [...diagnostics.sort(), ...lockDiagnostics];
}
