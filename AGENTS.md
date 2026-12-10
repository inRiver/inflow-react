# AGENTS.md

Guidance for AI agents (and humans) working in this repository. Read this before making changes.

This file covers *process and pitfalls*. For architecture and package boundaries, read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — do not duplicate it here. For setup, see [`docs/LOCAL_SETUP.md`](docs/LOCAL_SETUP.md).

## What this repo is

`@inriver/inflow-react` — a published npm library: shared MUI theme, design tokens, and thin themed MUI wrapper components for Inriver product UIs, plus a showcase app used for design review. Two jobs, one repo, intentionally separate public API (see ARCHITECTURE.md).

## Commands

| Task | Command |
| --- | --- |
| Run tests (watch) | `npm test` |
| Run tests once (CI-style) | `npm run test:run` |
| Lint | `npm run lint` |
| Build (library + showcase) | `npm run build` |
| Packed-install smoke (library packaging) | `npm run build`, then `npm run test:pack` |
| Dev server (showcase) | `npm run dev` |

There is no `typecheck` script — type checking happens through `tsc -b` inside `npm run build`.

## The non-negotiable gate: build and tests must pass before you finish

**Run `npm run build` AND `npm run test:run` before reporting done, and absolutely before any commit.** A change is not complete while either is red.

Both are required because they catch different things: Vitest transpiles with esbuild, which **strips types without checking them** — so green tests do NOT mean the types compile. `tsc -b` inside `npm run build` is the only type check, and it covers the showcase too, not just the library. A commit with green tests and a red build has shipped here before; do not repeat it.

When a change you made breaks a test, first decide which side is stale:

- **The code regressed** → fix the code, not the test.
- **The change is intentional and the test encodes the old behavior** → update the test *in the same commit as the behavior change*, and say so in the commit message.

Never delete or weaken a failing assertion just to make the suite pass. Never commit a behavior change while leaving its tests stale — that is how a red suite slips through review (this has happened here).

Tests live next to source as `*.test.tsx`. Render through `src/test/renderWithInflow.tsx`, not a bare `render`, so components get the Inflow provider.

## MUI 9 layout props

MUI 9 removed system props from `Stack` — it accepts only `direction`, `spacing`, `divider`, `useFlexGap`, and `sx`. Put `alignItems`, `justifyContent`, `flexWrap`, etc. in `sx` (the codebase standard: `sx={{ alignItems: 'center' }}`). This compiles fine through Vite dev (esbuild strips types) but fails `tsc -b` — another reason the build gate above is mandatory.

## Theme changes start in the canonical theme definition

`src/theme/inflow.ts` is the single source of truth for palette, typography, shape, **elevation/shadow values**, and MUI `defaultProps` / `styleOverrides`. Tokens for custom surfaces live in `src/theme/inflow-tokens.ts` / `src/theme/tokens.ts`.

- **Do not hardcode visual literals** (colors, shadows, radii, spacing) inside components. If a value isn't in the theme or tokens, add it there first, then reference it. Hardcoded `rgba(...)` literals in a component are a defect, not pragmatism.
- If a style can be an MUI default or override, put it in the theme rather than repeating `sx` across apps.
- Dark mode ships in the published library and showcase. `INFLOW_DARK_MODE_ENABLED` remains a public compatibility export and is always `true`. Validate changes in both light and dark modes.
- Styling `@mui/x-date-pickers` components through the theme requires the key from **that** package (e.g. `MuiPickerDay`, not `MuiPickersDay`) and a one-time `import type {} from '@mui/x-date-pickers/themeAugmentation'` for the keys to type-check.

## Component API discipline

Themed components are thin MUI wrappers with a stable public contract. When adding or changing props:

- Keep **orthogonal concerns on separate props**. Elevation/layering (backdrop, scroll lock, z-index, shadow) belongs to the presentation prop (e.g. `mode`); content/behavior defaults (width, resizable, close-on-navigation) belong to the semantic prop (e.g. `variant`). A style that describes where a surface sits in space must be keyed off a prop that describes where it sits in space — never off a prop that describes what it is for.
- Watch the **state space**: if two props combine into N×M states but only a few are meaningful, the axes are miscut — raise it before adding more prop-driven styling.
- This is a published, versioned package. Changing a prop's meaning or default is a visual/behavioral change for every consumer — treat it with semver care (see `docs/VERSIONING.md`).

## Package boundary changes

The boundary is what ships and what consumers install: `package.json` (`exports`, `files`, dependencies, peers), `vite.lib.config.ts`, `tsconfig.app.json`, `tsconfig.lib.json`, `tsconfig.cli.json`, the scripts that write into `dist/`, and the published entries (`src/index.ts`, `src/ag-grid/`, `src/datetime/`, `src/cli/`). Tests, lint and `tsc -b` cannot see the packed artifact. `npm run test:pack` can, and it packs the `dist` already on disk, so run `npm run build` first, then `npm run test:pack`, before reporting done.

- **Ask the maintainer before editing.** A change to `exports`, `files`, a dependency's kind or range, a peer, or which packages the bundle externalizes is a maintainer decision (see `.github/CODEOWNERS`): lay out the options and their trade-offs, then wait for the answer. A change that cannot reach the packed artifact (tests, showcase pages) needs no ask; a `devDependency` the library build bundles, such as `@mui/icons-material`, counts as shipped.
- **Keep dependencies MIT-compatible.** Never add or import dependencies or assets with copyleft (e.g. GPL, AGPL) or commercial/proprietary licenses (e.g. `@mui/x-date-pickers-pro`, `@mui/x-license`). If compatibility is unclear, warn the user and ask the maintainer before proceeding (`scripts/repo-guardrails.test.mjs` enforces the dependency allowlist in `npm run test:run`). Update `THIRD_PARTY_NOTICES.md` whenever third-party code or assets are bundled or copied into `dist/`.
- **Weigh the dependency kind.** For each package, compare dependency, optional peer and bundling. One that only a subpath needs and the host app owns (MUI X pickers, dayjs) fits an optional peer (`peerDependenciesMeta`, plus a matching `devDependency` for the showcase). Changing a required peer range is MAJOR (`docs/VERSIONING.md`).
- **Opt in per entry.** The root entry loads with every optional package absent; heavy packages enter through their own subpath. Add a new entry to `vite.lib.config.ts`, `tsconfig.lib.json`, `package.json` (`exports` and `files`) and `docs/ARCHITECTURE.md` in one commit, and give it a render check in `scripts/pack-smoke.mjs`.
- **Keep third-party runtime code with its subpath.** Styling for third-party components can stay in the core theme; behavior that needs their runtime (the picker action bar, popup gap, field defaults) lives in `src/datetime/`, so the core theme never imports an optional package at runtime.
- **Write imports for native Node ESM and CJS.** Dayjs plugins and locales carry the extension (`dayjs/plugin/utc.js`); library code takes MUI components as named imports from `@mui/material`, because a default import such as `@mui/material/Button` passes tests and breaks the CJS bundle.
- **Move the docs with it.** `docs/ARCHITECTURE.md` (package boundary), the README API table, `public/llms.txt`, the Guidelines page, and a tagged `CHANGELOG.md` `[Unreleased]` entry.

## Refactors keep the look

When the look must not change (reworking a designer's PR, moving styles into the theme), capture a baseline first: screenshots, plus computed styles for size, spacing, color, typography, shadow, radius and placement of the affected surfaces, open and focused states included, in light and dark. Diff against it after each change; the intended differences are the only differences.

## Date and time code

Results depend on the host time zone, so time-zone-sensitive datetime tests also run under other host zones: list them in `scripts/datetime-host-timezones.test.mjs`. Tests that read "today" freeze `Date` with `vi.useFakeTimers({ toFake: ['Date'] })`.

## Tests and demos move together

Every demo in `src/showcase/demos/` ships with a `<Name>Demo.test.tsx` alongside it. This is an invariant, not a conditional:

- **Adding a demo** means adding its test in the same commit — even if the demo is "just" a showcase page.
- **Changing a demo** — new scenarios, renamed labels, restructured layout, changed defaults — means updating its test in the same commit. There is no "the existing test still passes" exemption: if the demo's UI surface changed, the test must cover the new surface.
- The same applies to pages in `src/pages/` and components in `src/components/themed/`, which already follow this rule.

The phrasing matters because a literal reading of "update the test when you rewrite a demo" lets an agent add scenarios to a demo that has no test and conclude no work is required. That has shipped here; do not repeat it. When a demo has no test, treat adding one as part of any change to that demo.

Demo tests are shallow smoke tests: render through `src/test/renderWithInflow.tsx`, assert each scenario/frame renders, and exercise the playground controls that change the rendered output (see `ChipDemo.test.tsx` and `PageHeaderDemo.test.tsx` for the pattern). See [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md) for the fuller contributor-facing version.

## Deprecated components — hidden from the showcase, kept in the API

When a `Themed*` wrapper is deprecated (marked `@deprecated` in its source, e.g. `ThemedButton`, `ThemedTextField`), deprecating is a *two-sided* change and both sides ship together:

- **Keep the public API.** The component file, its export from `src/components/themed/index.ts`, and its entry in the README API table all stay. Removal is a semver-major decision (see `docs/VERSIONING.md`) — never delete a deprecated export in a minor/patch change.
- **Hide it from the showcase.** The showcase is consumer-facing guidance, so it must not demonstrate or advertise a deprecated component:
  1. In the demo page (`src/showcase/demos/<Name>Demo.tsx`), remove the `DemoVariantTabs` MUI/Themed tabs, the themed import/render branch, and the themed code example — leave only the plain MUI demo.
  2. Add a deprecation `Alert` (`severity="warning"`) at the top of the demo stating the component is deprecated, will be removed in the next major release, and what to use instead.
  3. Remove the component's entry from `THEMED_COMPONENT_INFO` in `src/showcase/themedComponentInfo.ts` (this clears the sidebar badge).
  4. Swap any usage in `src/pages/PreRenderedPage.tsx` (rendered output *and* the copy-paste code strings) to the plain MUI equivalent.
- **Partial deprecation is a defect.** A demo page that shows a deprecation warning *and* still offers a live themed tab contradicts itself. When you deprecate a component, do all of the above in one commit; when you find one already deprecated in source but still showcased, fix it the same way.

## package-lock.json — do not commit platform drift

This is a cross-platform repo; CI and most consumers run Linux. If your local `git status` shows `package-lock.json` modified with a large diff of **deletions** to `node_modules/@esbuild/*`, `node_modules/@rollup/*`, or similar platform-keyed optional packages, that is your local npm pruning binaries for other operating systems. **Discard it: `git checkout -- package-lock.json`.** Committing it breaks `npm ci` on other platforms. Only commit lockfile changes that correspond to a real `package.json` dependency change you made.

## Commit conventions

History follows Conventional Commits: `feat(scope): ...`, `fix(scope): ...`, `test: ...`, `chore(release): ...`, `docs: ...`. Match that style. Only commit when explicitly asked.

## Changelog entries ship with every release

A release (a version bump and tag, e.g. `chore(release): x.y.z`) is incomplete unless `CHANGELOG.md` contains a matching `## [x.y.z] - <date>` section in the version-bump commit, or in a commit that landed just before it.

Use the established format: `### Added`, `### Changed`, `### Fixed`, `### Security`, and `### Deprecated` subsections; one fact per bullet; and tag each bullet with `Showcase-only:` at the start or `(library-facing)` at the end so the showcase Changelog page can filter correctly. Untagged bullets are allowed for dependency, security, or maintenance notes.

The showcase Changelog page parses `CHANGELOG.md` directly at build time, so malformed headers or missing tags surface there. The changelog is the only consumer-facing record of what changed between versions; releasing without it ships an invisible change.

## Definition of done for any change

1. `npm run build` green (this is the type check — includes the showcase).
2. `npm run test:run` green.
3. `npm run lint` clean on touched files.
4. Behavior changes and their test updates are in the same commit.
5. No new hardcoded theme literals in components.
6. `package-lock.json` only committed when `package.json` actually changed.
7. Release commits include the matching `CHANGELOG.md` section.
8. Package-boundary changes also pass `npm run test:pack` after the final build, and were agreed with the maintainer before the edit.
