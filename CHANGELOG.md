# Changelog

All notable changes to `@inriver/inflow-react` are documented here. This project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Showcase-only: headed Guidelines and Accessibility sections for Button, Tooltip, Alert, Toast, Snackbar, Tabs, Switch, Checkbox, Radio, Select, Autocomplete, Text Field, Menu, Toggle Button, Checkbox Group and Radio Group. Every page uses the same layout (When to use, When not to use, Variants, Where actions go, Behavior, Content, Choosing between, Do and don't, Related), and a test enforces the order. Each Accessibility section lists current behavior and known issues taken from the code.
- Added `position="bottom"` to `ThemedRightPanel` for wide content. It opens over the page without a backdrop or scroll lock. Resize it from the top edge with the pointer or the Up, Down, Home and End keys (library-facing).
- Bottom panels render on the server and keep the resize handle's accessible range in sync with the viewport or container (library-facing).
- `ThemedRightPanel` and `ThemedDetailPageShell` accept `mode`, `width` and `topOffset` only when the panel is known to open on the right. Omitting `position` still defaults to the right (library-facing).
- Added a `contained` prop to `ThemedRightPanel`: positions the panel inside its nearest positioned ancestor instead of the viewport, for mock pages and embedded surfaces. A contained panel does not take focus on open, ignores the one-panel-at-a-time rule and closes on Esc only while focus is inside it (library-facing).
- Added `compact` and `subtitle` props to `ThemedDetailPanel`: a smaller title with a caption, actions in the header before the close X, no footer and edge-to-edge content, for the bottom panel (library-facing).
- Showcase-only: the Panels page has a "Bottom panel type" demo (a bottom panel open on a mock page with an AG Grid), and the guidelines compare the right panel and the bottom panel side by side (Panel types, Core rules, a Bottom panel section).
- Added optional `onBack` and `backAriaLabel` props to `ThemedDetailPanel`: a back arrow before the title, for a secondary view that replaces the original in place; `backAriaLabel` names the arrow and defaults to "Back" (library-facing).
- Added optional `onBack` and `backAriaLabel` props to `ThemedChatPanel`, for an assistant nested in another panel; the back arrow sits before the assistant pill (library-facing).
- Showcase-only: the Panels page has headed guidelines and Accessibility notes: Panel types, When to use, When not to use, Where actions go, the Core rules, Panel widths, Secondary views and Panel scenarios tables from the Right Panel Specs worksheet, and known issues.
- Showcase-only: a "Create signal" Right Panel scenario (a 520px overlay with a disabled primary until the name is filled and a nested Query Assistant with a back arrow), and a Detail Panel secondary view.
- Added an optional `icon` prop to `ThemedPageHeader`: a decorative icon in the circle before the title, shown when there is no `onBack`, for pages that use breadcrumbs instead of a back action (library-facing).
- Showcase-only: component pages can show headed Guidelines and Accessibility sections (When to use, When not to use, Where actions go, Content, Related) with rule lists and tables, through `guidelineSections` and `accessibilitySections` in the demo registry.
- Showcase-only: Page Header and Dialog pages have headed guidelines for when to use each, where actions go, breadcrumbs (they list every page above the current one and replace a back action) and content, plus component-specific Accessibility notes with known issues.
- Showcase-only: `DESIGN.md` documents action placement for the page header, page body, dialog and panels.

### Changed
- Showcase-only: the Panels page now includes the Detail Panel and Right Panel Pattern examples. Both `#/components/detailpanel` and `#/components/rightpanelpattern` redirect to `#/components/rightpanel`.
- Showcase-only: the panel examples preserve edits across secondary views and clear the bottom panel's selection on close.
- Showcase-only: the Toast demo shows one banner at a time and separates viewing details from undoing an archive.
- Showcase-only: the Text Field guidelines identify small as the default size.
- Overlay panels now sit below their dropdowns and discard dialogs so those controls remain interactive (library-facing).
- Closing an overlay panel with its discard dialog open restores page scrolling (library-facing).
- Showcase-only: the Dialog guideline for opening a dialog from a dialog now says to avoid it and never stack more than two.
- Showcase-only: the Capitalization page has "Radio Labels", "Toggle Button Labels", "Select Options", "Helper Text" and "Tabs" (all sentence case) and "Panel Titles" (Title Case, for example "Edit Product") rows, next to Modals (sentence case). The Error Messages example is now generic text.
- Showcase-only: right panel and detail panel demos use small text fields, a Cancel and a primary in the footer (disabled until mandatory fields are filled) and Title Case button labels.
- Showcase-only: the default Actions guideline no longer says "sentence-case labels", which contradicted the Capitalization page (buttons use Title Case). The Page Header demo labels follow it ("Save Changes"), and the Dialog demo title is sentence case ("Dialog title").
- Showcase-only: the Page Header demo's breadcrumb example shows a page icon in the circle instead of a back arrow.
-`ThemedDialog` title bar is shorter: vertical padding went from 24px to 12px (the title bar is about 64px tall instead of 88px). Side padding, title size and the close button are unchanged. This is a visual change for every consumer of `ThemedDialog` (library-facing).

## [4.1.0] - 2026-12-10

### Added
- Showcase-only: Date Picker demo frame "Date filter (single date or range)", which replaces the "Date range (single input)" frame (the click-two-days calendar composition) so one control covers a single date and a range: a compact date-column filter whose trigger is a filter icon (a dot marks an active filter; the tooltip and label give the applied value: "Jan 1 – Feb 28", "Jan 1", or "All"), and a small popup with a Between / On date operator, From and To inputs or one Date input, and Reset (text) / Apply (outlined secondary). Switching to On date keeps the first date; a To before From shows an inline error and blocks Apply; dates are stored as ISO strings and compared by calendar day, both ends included, with empty cells never matching.
- Showcase-only: Autocomplete demo frames "Compact header filter (inline label)" (a borderless filter with the name inline before the value, an arrow and a clear X, built from a standard-variant `TextField` with a start adornment) and "Required choices (no clear)" (the rule to set `disableClearable` on fields that always need a value, such as priority or status, and keep the clear icon for optional fields and filters).
- Showcase-only: every multi-select Autocomplete demo dynamically measures available field width with `ResizeObserver` and shows as many chips as fit on one line, then a "+N" with a tooltip and `aria-label` (`renderChipsWithCount`), except the compact header filter, which shows text.
- Showcase-only: Autocomplete demo frame "Multi-select filter with Select all": the same filter with a tri-state "Select all" row (indeterminate when some are picked; clicking selects all, or clears when any are picked), shown next to the filter without one.
- Showcase-only: Autocomplete demo frame "Multi-select filter with a long list (table column)": a popover filter with search, a tri-state "Select all" that acts on the rows the search leaves, a scrolling checkbox list and a footer Clear, with guidance on when to use it instead of the short-list filter.
- Showcase-only: Autocomplete demo frame "Multi-select filter (select, then clear)" and snippet: a checkbox multi-select for filters that shows as many chips as fit and a "+N", has no "Select all" (nothing selected means no filter), and clears with the X icon, with guidance on when to add "Select all" and how to match it in AG Grid set filters.
- Showcase-only: Autocomplete demo frame "Grouped options with a path (work areas)": a single-select list using `groupBy` headers, `getOptionKey` IDs, qualified committed labels, a breadcrumb on each row so same-named options can be told apart, and a search that also matches the path.
- Showcase-only: suppressed password-manager autofill icons (`data-1p-ignore`, `data-lpignore`, `data-form-type="other"`) on the Autocomplete and long-list filter inputs.
- Enforced MIT-compatible dependency license auditing across `package.json` and `package-lock.json` via `scripts/license-policy.mjs` and `test:scripts`, documented in `AGENTS.md`.
- Added regression test coverage for `CodeBlock`, `cleanupWithInflow`, `DateFilterField`, and `TextFieldDemo` states.

### Changed
- Showcase-only: the Autocomplete "Limit tags" demo renders the first two chips (one on narrow viewports), a "+N" badge, and an accessible `aria-live="polite"` / `aria-describedby` summary on one line with `renderValue`, so the field keeps the same height focused or not (`limitTags` wraps on focus).
- Showcase-only: the Autocomplete, Text Field and Date Picker "All States" examples sit in a responsive grid (`minmax(min(100%, 240px), 1fr)`) with an equal gap between columns and rows and full-width fields (the old wrapping row had no vertical gap).
- Showcase-only: switched `CodeBlock` syntax highlighting from document-wide `Prism.highlightAll()` scans to memoized per-block `Prism.highlight()` calls with `Prism.manual = true` and declarative `language-*` / `tabIndex` attributes.
- Removed the obsolete `Prism.highlightAll` mock and 15s test timeout override from `GroupedInputsDemo.test.tsx`.

### Fixed
- Flushed test-owned `InflowProvider` Emotion `<style>` tags between Vitest renders (`cleanupWithInflow`) and inside `modeSweep.test.tsx`, eliminating quadratic jsdom style accumulation and CI test timeouts while preserving caller-owned caches, hydration tags, and Emotion's singleton `css` cache.

## [4.0.0] - 2026-12-02

### Added
- Added an optional `container` prop to `ThemedMenu` (library-facing).

### Removed
- `ThemedButton` and `ThemedButtonProps`; use MUI `Button` inside `InflowProvider` (library-facing).
- `ThemedTextField` and `ThemedTextFieldProps`; use MUI `TextField` inside `InflowProvider` (library-facing).
- `createDefaultTheme` and `defaultTheme`; use `createInflowTheme` and `inflowTheme`, or MUI `createTheme` for an unthemed baseline (library-facing).
- `ThemedChatPanel` `onSend`; use `onSendMessage(text)` (library-facing).
- Showcase-only: removed the legacy `--iv-purple-LEGACY-DO-NOT-USE` CSS variable.

### Changed
- Moved `InflowLocalizationProvider` to `@inriver/inflow-react/datetime/client`; `@inriver/inflow-react/datetime` remains server-safe. The package root and `/datetime/client` carry `'use client'` boundaries (so root exports, including `createInflowTheme` and tokens, are client-side in React Server Components) (library-facing).
- Validated against MUI 9.6 (`@mui/material` 9.6.0, `@mui/icons-material` 9.6.0, `@mui/x-date-pickers` 9.18.0) and promoted the `react19-mui9.6` checkpoint; peer ranges (`@mui/material >=9.0.0 <10.0.0`, optional `@mui/x-date-pickers >=9.0.0 <10.0.0`) remain unchanged (library-facing).

### Fixed
- Fixed `ThemedChatAccordion` summary font size under MUI 9.6 `AccordionSummary` (library-facing).
- Fixed the `ThemedFileTypeIcon` CommonJS `SvgIcon` import (library-facing).
- Fixed TypeScript `NodeNext` / `node16` declaration resolution with `.js` / `.cjs` relative specifiers and dual `.d.ts` / `.d.cts` exports (library-facing).
- Showcase-only: fixed `DataTable` isolated row state, `readOnlyEdit`, and focus/edit decoupling.
- Showcase-only: updated `ComponentCustomizationPanel` snippets to use `/datetime/client`.
- Showcase-only: updated `GuidelinesPage` and `MigrationPage` for the 4.0.0 API and checkpoint.
- Showcase-only: updated `ButtonDemo` and `TextFieldDemo` to use MUI components.

## [3.16.0] - 2026-11-26

### Added
- Opt-in `@inriver/inflow-react/datetime` entry: `configureDateTime`, `getDateTimeFormats`, the `formatDate`/`formatTime`/`formatDateTime` display formatters, the `dateColumn`/`dateTimeColumn` AG Grid column fragments and `InflowLocalizationProvider`, which gives MUI X pickers the shared locale, clock and formats, the compact Cancel/OK action bar and the popup gap. A `timeZone` (provider prop or `configureDateTime`) also becomes the default `timezone` of time and date-time pickers when the app has registered the dayjs `utc` and `timezone` plugins; date-only pickers are never converted. The root entry does not load it (library-facing).
- Autocomplete rows that contain a `Checkbox` or `Radio` stay flat when selected, since the control already shows the state, and sit tighter (6px 12px padding, 10px between control and label). Use with `multiple` and `disableCloseOnSelect` for checkbox multi-select (library-facing).
- `renderCheckboxOption` and `renderRadioOption`: `renderOption` helpers for Autocomplete that put a checkbox or radio on each row, e.g. `<Autocomplete multiple disableCloseOnSelect renderOption={renderCheckboxOption} />` (library-facing).
- `ThemedMenu` `multiple` prop: shows a checkbox on each item from its `selected` value and keeps the menu open while items are toggled; items use `role="menuitemcheckbox"` with `aria-checked` (library-facing).
- `ThemedMenu` `radio` prop: a pick-one menu with a radio button on each item (`role="menuitemradio"`); choosing an item closes the menu (library-facing).
- `ThemedMenu` item `groupLabel`: renders a group heading before an item to split a menu into sections (library-facing).
- Showcase-only: a Content standards page documenting the date and time formats, the clock and timestamp rules and the English month names and AM/PM used in tables.
- Showcase-only: Text Field demo frame "Read only - all inputs" (text, multiline, select, Autocomplete, date picker, filled and standard).
- Showcase-only: Text Field demo frames for read-only next to disabled, and a readOnly control in the interactive frame.
- Showcase-only: Text Field demo frame for a character limit (`maxLength` plus a right-aligned `n/100` count in the helper text, Material's pattern); the count only shows when a limit is set.
- Showcase-only: Menu demo frames for multi-select with checkboxes (MUI `MenuList` and `ThemedMenu`).
- Showcase-only: Autocomplete demo frames for limit tags, loading (async), disabled options and creatable (free solo), following the MUI Autocomplete docs.
- Showcase-only: Autocomplete demo frames for multi-select with checkboxes and single-select with radio buttons, with a copy-paste `renderOption` example.

### Changed
- `@mui/x-date-pickers` (`>=9.0.0 <10.0.0`) and `dayjs` (`^1.11.0`) are now optional peers instead of dependencies, so installing this package no longer installs them. The root entry never loaded them, so apps that do not use `@inriver/inflow-react/datetime` are unaffected. Install both if you use that entry, or if your app imports them without listing them in its own `package.json` (library-facing).
- Read-only fields (outlined text fields, selects, Autocomplete and date pickers; filled and standard variants drop their hover change and text cursor) now look distinct without looking disabled: full-contrast text, a subtle tint (`action.hover`), the soft divider border with no hover change, a default cursor and the normal focus ring (library-facing).
- Autocomplete chips for selected values in multiple mode are now small by default, matching the design spec (library-facing).

## [3.15.0] - 2026-11-17

### Added
- Zero-dependency `inflow` CLI shipped in the package (`bin.inflow`, `dist/cli`): `inflow component --list|<Name>`, `inflow tokens`, `inflow search <query>` and `inflow docs <setup|theming|migration>`, each with `--json` output. Its manifest is generated from the library's exports during `build:lib` and checked by the new `test:scripts` step in `test:run` (library-facing).
- `InflowProvider` emits the full token surface as scoped `--infl-*` CSS variables instead of a partial subset. The generator is shared with the showcase Tokens page (library-facing).
- `ThemedTablePage`: a page shell combining an optional `ThemedPageHeader`, an application-owned toolbar and a `ThemedTable`, with built-in loading and empty states (library-facing).
- `ThemedDetailPageShell`: page content paired with a controlled `ThemedRightPanel` and `ThemedDetailPanel`. In push mode it consumes the provider's `--infl-right-panel-width`, so do not also apply that variable to an ancestor (library-facing).
- `ThemedPageHeader` `titleComponent` prop (default `h1`) and `sx` prop (library-facing).
- Showcase-only: the showcase is now a docsite with a CLI reference, copy-paste pattern recipes (table page, detail page, right panel) and an `llms.txt` page with a download.
- `axe-core` dev dependency and an accessibility ratchet that runs axe across the themed wrappers. Dev-only.

### Changed
- `ThemedRightPanel` resize handle is keyboard accessible: it exposes `role="separator"` with ARIA value attributes, is focusable, resizes in 10px steps with the arrow keys, jumps to the limits with Home/End, and shows a focus-visible style (library-facing).
- `ThemedCard` sets its title through `slotProps.title` instead of the deprecated `titleTypographyProps`. No prop changes for consumers (library-facing).
- `ThemedStepper` clickable step buttons are styled with `sx` instead of a `styled()` wrapper. No prop changes; consumers targeting generated Emotion class names for these buttons should verify their selectors (library-facing).
- Showcase-only: redesigned landing page built around a product narrative, with `ThemedPageHeader` as its live-proof header; updated Home and Introduction navigation links and icons.
- Showcase-only: the MUI-default comparison is removed and the showcase always renders Inflow.
- Showcase-only: refreshed `llms.txt` for the new patterns and deprecations.

### Fixed
- Showcase-only: push-panel recipe previews stay usable inside the demo frame.

### Deprecated
- `createDefaultTheme` and `defaultTheme` are marked `@deprecated` and will be removed in the next major release, because the showcase no longer offers an MUI-default comparison. Use `createInflowTheme` and `inflowTheme` (library-facing).

## [3.14.0] - 2026-11-12

### Added
- A single optional `local-assets.css` export combines the bundled Inter and legacy icon stylesheets without changing the default CSS-free JavaScript/provider behavior (library-facing).
- Showcase-only: a local-assets setup guide distinguishes the showcase's explicit opt-in from consumer defaults and documents package size, global CSS, SSR, deployment and compatibility tradeoffs.
- Optional self-hosted `fonts/inter.css` and `fonts/material-icons.css` exports with local WOFF2 assets, font provenance and SIL OFL notices. Font loading remains opt-in for consuming apps (library-facing).

### Changed
- Showcase-only: Local assets and Import Guidelines label the showcase's default local-assets use as an explicit exception to the library's opt-in behavior.
- Showcase-only: the local-assets guide explicitly states the library's opt-in default, the showcase's combined import and when intranet apps need both font stylesheets.
- Showcase-only: the local-assets guide uses a single-column setup reference, shorter copy and expandable partial imports instead of comparison cards.
- Built-in component and theme icons use bundled SVGs instead of requiring a Material Icons web font. Caller-provided string icons remain supported through the optional icon stylesheet; custom React-node icons remain unchanged. Consumers targeting built-in icon span classes should update their selectors for SVG roots (library-facing).
- Showcase-only: Inter and legacy example icon fonts load from local assets rather than Google Fonts, including normal/italic text and non-Latin subsets.

### Security
- Override `minimatch` to `^11.0.8` to resolve a moderate-severity DoS advisory (GHSA-g3hv-75wg-m249) in the dev-tooling chain; `npm audit` now reports 0 vulnerabilities. Dev-only — no impact on the published library runtime.

## [3.13.0] - 2026-11-11

### Added
- `ThemedMenu` optional `header` and `cta` props for product-scoped menus and upgrade actions (PR #15; library-facing).
- Showcase-only: the Autocomplete demo exposes `disableClearable` (PR #15).
- `ThemedChatPanel` `messageMaxWidth` prop: CSS max-width for the user message bubble (default `'75%'`), so apps matching a wider reference layout (e.g. the legacy agent chat) can widen the message column on narrow panels (library-facing).
- `ThemedChatPanel` `threadSx` prop: additional `sx` styles merged onto the scrolling message thread (e.g. `px` for horizontal padding); the panel keeps its layout (flex growth, scroll, direction) (library-facing).
- Showcase-only: the Chat Panel demo has "Bubble max width" and "Tight thread padding" controls, and its code example shows `messageMaxWidth` and `threadSx`.

### Changed
- `ThemedMenu` non-dense rows now have a 36px minimum at every breakpoint. This replaces the previous nominal 32px desktop rows and MUI's 48px minimum below `sm`; dense rows are unchanged. Validate compact/touch layouts in consuming apps and make an explicit semver decision before release (PR #15; library-facing).
- `ThemedMenu` locked items keep full-strength text, use the normal hover treatment without a ripple, and place the explanatory tooltip at `right-start` instead of `bottom-end`. Verify tooltip flipping near viewport edges in light and dark modes (PR #15; library-facing).
- Refreshed documentation to reflect dark mode shipping since 3.11.1, canonical theme ownership, and the showcase-only legacy CSS tokens. Added guidance and a nested-provider regression test for scoped CSS variables in portal content.

### Fixed
- `ThemedMenu` keyboard navigation reaches locked options and the CTA, whose contained-button presentation now has `menuitem` semantics. Locked tooltips describe the visible label instead of replacing its accessible name. Menus containing locked options also allow focus on disabled options, but still prevent their activation; menus without locked options keep skipping disabled items (library-facing).
- `ThemedMenu` disabled CTAs no longer stall Home/End or arrow-key wrapping. The CTA remains a single focusable menu item when disabled in a locked menu and retains focus if its disabled state changes while open. Its contained Button presentation preserves disabled colors without extra opacity, centered wrapping labels, and primary-button contrast during keyboard focus (library-facing).
- `ThemedDialog` preserves consumer `slotProps`, including non-paper slots, callback paper props, refs, and object/callback/array `sx`. Consumer paper styling composes after the wrapper defaults (library-facing).

## [3.12.0] - 2026-11-05

### Added
- `ThemedChatPanel` `toolsMenuProps` prop: passes MUI `Menu` props to the composer tools menu, so apps can place it (`anchorOrigin`/`transformOrigin`, e.g. centered above the `+`) or style it (`slotProps.paper`, such as a `className` to target it). The panel keeps control of opening, closing and the menu's accessible wiring (library-facing).
- Showcase-only: the Chat Panel demo has a "Tools menu placement" control (above, left / centered / right), and its code example shows `toolsMenuProps`.

### Fixed
- `ThemedChatPanel` tools menu (the composer `+`) opens above the button, left-aligned with it so it stays inside the panel, like the reference chat's upward menu. It used MUI's default placement and dropped down over the message input, and apps could not override it because the menu took no placement props; they now can through `toolsMenuProps` (library-facing, visible in light and dark).

## [3.11.2] - 2026-11-04

### Added
- `ThemedChatPanel` `charCountLabel` prop: unit word after the character count, default `chars`. Localized apps should pass a translated label, or `''` to keep the old `124 / 2000` text (library-facing).

### Changed
- `ThemedChatPanel` character counter reads `124 / 2000 chars`, uses the secondary text color instead of primary, and sits 8px below the composer, inset 12px (library-facing, visible in light and dark).
- `ThemedChatPanel` composer matches the reference chat: 14px input on a 28px line, vertically centered with 14px above and below for a 56px single-line height (without the input hint), multiline grows to a 104px cap (default `maxRows` about 2.71, was 4; rows are now taller, so an explicit `maxRows` gives a taller cap than before, e.g. `maxRows={4}` is 140px instead of 104px), 34px round `+`/send/stop controls pinned to the first line, and Stop uses the `stop_circle` icon (library-facing, visible in light and dark).
- `ThemedChatPanel` AI disclaimer is grey (`text.disabled`, the same grey as the reference chat on the white panel) instead of near-black, and uses `body2` (14px, regular) with 8px top spacing. It had been asking for `text.disabled` through the `Typography` `color` prop, which MUI 9 ignores for palette paths, so it inherited the primary text color (library-facing, visible in light and dark).
- `ThemedChatPanel` credits label is grey (`text.disabled`), and the input hint and upload progress label use the secondary text color, for the same reason: their colors had been ignored and they rendered near-black (library-facing, visible in light and dark).
- `ThemedChatPanel` input hint is a block that sits just under the input text with 8px below it, so it no longer touches the bottom edge of the composer and the composer is 66px tall with the hint shown (library-facing, visible in light and dark).

## [3.11.1] - 2026-11-03

### Added
- Dark mode is now generally available and enabled in published builds: `INFLOW_DARK_MODE_ENABLED` is always `true`, so `InflowProvider mode="dark"`, `createInflowTheme('dark')` and `createDefaultTheme('dark')` resolve to dark instead of falling back to light. The consumer controls the mode through the existing `mode` prop. (library-facing)
- Showcase-only: the System / Light / Dark color-mode selector in the header now appears in the deployed showcase (it was previously dev-only), so dark mode can be reviewed on the live site.

### Changed
- `resolveInflowColorMode` no longer warns or falls back to light when `'dark'` is requested; it returns the requested mode, since dark mode is always enabled. (library-facing)
- Removed the obsolete `ThemeContext.flagOff` test suite that pinned the now-removed disabled-dark behavior; the always-on color-mode behavior remains covered by `ThemeContext.test.tsx` and `modeRender.test.tsx`.

## [3.11.0] - 2026-11-03

### Added
- Dark mode (pre-release, behind `INFLOW_DARK_MODE_ENABLED`, off in published builds): same navy brand hue, tonal surface steps instead of shadows, adapted status colors, and WCAG AA contrast for text and field borders. Light mode is unchanged and locked by a guard test.
- `inflowGridThemeParamsDark` from `@inriver/inflow-react/ag-grid` for a dark AG Grid (library-facing).
- Showcase-only: Light | Dark switch in the header (local development only) and mode-aware Design Tokens and Guidelines pages.
- Tests: `lightModeGuard` (light values must not change), `darkContrast` (dark AA ratios) and flag tests.

### Changed
- Showcase-only: the Skeleton demo's interactive skeleton is sized per variant. The text skeleton is a thin line (210x14) instead of a 36px bar (it passed `height={60}` to every variant, and MUI scales a text skeleton to 60% of that), and the circular skeleton is a 60px circle instead of a 210x60 oval; rectangular and rounded stay 210x60.
- `Select` no longer forces `size: 'small'`; it follows the size of its `FormControl` or `TextField` as in MUI, so `size="medium"` gives the same 56px as a text field instead of staying at 37px (library-facing). `TextField` and `FormControl` still default to small. A bare `<Select>` outside a `FormControl` or `TextField` is now MUI's medium (56px) instead of 37px, so give it `size="small"` to keep the old height (visible in light).
- Dark mode (pre-release): raised `Card` and `ThemedCard` sit on the paper surface like flat and outlined cards (as in light, where every card is white) and get a soft 1px `surfaceVariant` hairline, because a shadow cannot show on dark. The outlined card keeps its defined `outlineVariant` line, so the two still differ. Light is unchanged (library-facing).
- Showcase-only: the Form Control demo now uses `InputLabel` + `OutlinedInput` inside `FormControl`, so its label floats in the border like `TextField` instead of sitting above as a separate `FormLabel`; the label is linked to the input and the state props are set once on the `FormControl`.
- Menus (`Menu`, `ThemedMenu` and the `Select` dropdown) use MUI's default elevation shadow and the theme's rounded corners again, in light and dark, and dark menus get a 1px `outline` edge because a shadow cannot show on dark. They had been square and shadowless with no border, so a menu over same-colored content (white on white in light) had no visible edge (library-facing, visible in light).
- `IconButton` colors work again: `primary`, `secondary` and `error` take their palette color, and `inherit` takes its parent's (white inside the AppBar). The theme had forced every icon button to the default grey (library-facing, visible in light only for icon buttons that set `color`).
- Tabs (`Tabs`/`Tab` and `ThemedTabs`) have an 8px gap between tabs in light and dark (library-facing, visible in light).
- `ThemedStepper` completed steps show a solid circle without the checkmark, in light and dark (library-facing, visible in light).
- Fixed the info icon in `Alert`, `ThemedAlert` and `ThemedToast`: it used `info_outline`, which is not a Material Icons Outlined ligature, so it rendered as 180px+ of raw text and pushed the message sideways (library-facing, visible in light).
- Standard `Alert` / `ThemedAlert` now use the same severity surfaces as `ThemedToast` in light (pink, yellow, blue, green tints with on-surface text); the warning and success icons use the darker status shade so they stay above 3:1 (library-facing, visible in light).
- Selected `ToggleButton` no longer draws an extra 1px accent ring in light or dark; selection reads from the tinted fill and bold label (library-facing, visible in light).
- Dark-mode-only styling for inline code chips, the active navigation pill, switch thumbs, chip icons and avatars. Light styles are unchanged.
- `ThemedAvatar` and the MUI `Avatar` use dark navy initials on the grey fill instead of white (1.88:1 contrast before, about 8:1 now), in light and dark, including the person icon and the group overflow count (library-facing, visible in light).
- `ThemedBadge` count text uses the contrast color of its fill (dark on the pale blue in dark mode, white in light) instead of always white (library-facing, dark only).
- `Chip` and `ThemedChip` delete icons match the chip's text color at full opacity in every variant, in light and dark, instead of a faint tint or the outline grey (library-facing, visible in light).
- Dark mode (pre-release): the `SpeedDial` action buttons sit on a raised surface with a `surfaceVariant` hairline, a shadow and a focus ring so they no longer blend into the page (library-facing, dark only).
- `Chip` and `ThemedChip` hover tint toward the brand blue instead of a darker grey: default filled chips use the primary tab tint (light) or `primaryFixed` (dark), default outlined chips use the pale blue row hover (library-facing, visible in light).
- Avatar initials inside a `Chip`, the inactive `Stepper` step icon and the empty `Rating` star now meet contrast in light (dark initials, and the `outline` token for the two icons) (library-facing, visible in light).
- Showcase-only: the success avatar in the Avatar demo and the Added / Fixed chips on the Changelog page use black text, which passes 4.5:1 on the success green and warning orange.
- `ThemedChatPanel` user message text is left-aligned inside its bubble; the bubble stays on the right (library-facing, visible in light and dark).
- Showcase-only: the AG Grid demo keeps the same header and row height in light and dark (32px / 40px); the dark params had been overriding them with the 48px / 52px library defaults.
- Showcase-only: the header color mode switch offers System, Light and Dark and shows the saved choice and the active mode; the Guidelines page has a complete setup example (follow the system, save a choice, return to System, style own panels).
- Showcase-only: the Linear Progress, Circular Progress, Rating, Slider and Badge demos label each example with its task, value and status, and name each control for screen readers.

### Changed
- Updated dependencies and tooling: `@mui/x-date-pickers` 9.17.0, Vite 8.3.5, Vitest and `@vitest/coverage-v8` 5.1.0, `@vitejs/plugin-react` 6.2.1, `react-router-dom` 7.18.5, `@types/node` 26.6.6, `globals` 17.14.0, and refreshed minimums for Emotion 11.14.x, ESLint 10.14.0, typescript-eslint 8.72.1 and TypeScript 6.0.3. TypeScript 7 and jsdom 30 are intentionally held back (typescript-eslint peer range and Node baseline, respectively).
- Security-floor overrides for `react-router` and `postcss` are now bounded ranges (`^7.18.5`, `^8.5.30`) so future re-resolution cannot pull an incompatible major.

## [3.10.3] - 2026-10-22

### Added
- Showcase-only: Changelog page in the showcase app renders library-facing changes parsed directly from `CHANGELOG.md`, with version jump-nav, color-coded subsection chips, and per-release cards.

### Changed
- The showcase Changelog page now parses handwritten entries directly from `CHANGELOG.md` (no generator step required for the page).

## [3.10.2] - 2026-10-22

### Added
- Showcase-only: the Tokens page documents spacing units 0.5–10, every MUI typography variant (size, weight, line height, letter spacing, and usage), the full light-mode palette from `theme.palette` including `palette.inflow`, and the three Inflow shadow levels with the MUI elevation ranges they cover.
- CSS tokens for the remaining Material 3 text roles (`display-large/medium/small`, `headline-medium`, `label-medium/small`) with matching `.text-*` utility classes (library-facing).
- Showcase-only: Grouped Inputs demo page that puts button groups, grouped options (Autocomplete `groupBy`, Select `ListSubheader`), and a number-with-unit field (number and unit select side by side with joined borders) on one page with compact controls inside each example (size, disabled, button group variant and orientation) that default to the small Inflow size, plus smoke tests.
- Showcase-only: Grouped Inputs field group section (two to five fields in a row with an icon or word between them, such as min/max) that stacks into one column when its container is narrow, with nine splits (even, first/last wider or narrower, 3:1, middle wider, ends wider), inputs or dropdowns per field, a separate icon/word/none separator for each gap, and a width-percentage readout, to review how a row should divide its space.
- Parity tests that keep `tokens.ts` and the CSS `--text-*` tokens in line with the theme.

### Changed
- Showcase-only: the settings controls (dropdowns and checkboxes) in the props playground, customization playground, and Grouped Inputs are left-aligned instead of centered.
- `ListSubheader` (including Select group headings) now matches Autocomplete group labels: weight 600 on all subheaders, and on-surface-variant color on the default color only (`color="primary"` and `color="inherit"` are unchanged).
- `Select` uses the same `ExpandMore` chevron as `Autocomplete` instead of MUI's stock triangle, set once in the theme (`MuiSelect.defaultProps.IconComponent`). Every `Select` in consuming apps picks this up (library-facing).
- Showcase-only: Input Adornment demo icons are `fontSize="small"` and its wrapped example fields use flex gap so they no longer touch.
- `--font-size-body2` is 14px (was 13px) and `--text-body-large-letter-spacing` is 0 (was 0.5px), matching `theme.typography.body2` and `body1`. Page text set through the base `html, body` styles has slightly tighter letter spacing (library-facing).

## [3.10.1] - 2026-10-19

### Changed
- Promoted `react19-mui9.5` to the current compatibility checkpoint (previously `react19-mui9.4`).
- Bumped `@mui/material` and `@mui/icons-material` to `^9.5.0`, `@mui/x-date-pickers` to `^9.15.0`, `react` and `react-dom` to `^19.3.1`, and refreshed dev dependencies (Vite, Vitest, ESLint, typescript-eslint, Playwright, testing-library, @types/node, globals).

## [3.10.0] - 2026-10-19

### Added
- `ThemedPageHeader` accepts a `breadcrumbs` prop (for example a `ThemedBreadcrumbs`) that renders above the title in place of the `eyebrow` (library-facing).
- Showcase-only: Page Header demo examples for a title-only header and a header with breadcrumbs.
- `ThemedFileTypeIcon`: a file-type icon that renders any extension on a page outline with a folded corner and a label showing the extension. Known formats are colored by family (documents, audio, video, image, compressed) and unknown formats stay neutral. Supports `size` (`sm`, `md`, or a width in px), `tone`, and `decorative` (library-facing).
- `inflowFileTypeColors`, `inflowFileTypeExtensions`, and `normalizeFileExtension` theme exports for the file-type color families and extension parsing (library-facing).
- Showcase-only: File Type Icon demo with a props playground, a format gallery, and a table-row example.

### Changed
- Outlined primary `Button` has a `surfaceLowest` background (white in light mode) instead of a transparent one, so it reads the same on the pale app background. Hover is unchanged (library-facing).
- `ThemedPageHeader` vertical padding is 10px instead of 12px, so the header is 76px tall with or without an eyebrow line. Headers with an eyebrow were 80px; title-only headers are unchanged at 76px (library-facing).

### Security
- Applied `npm audit fix` for `source-map-js` 1.2.1 → 1.2.2 (GHSA-68fv-2mgg-jv7q).

## [3.9.2] - 2026-10-05

### Fixed
- Resolved `npm audit` vulnerabilities by updating the `overrides` for `undici` (`^7.29.1`) and adding `brace-expansion` (`>=5.0.12`).

## [3.9.1] - 2026-10-05

### Deprecated
- `ThemedButton` and `ThemedTextField` are deprecated. The Inflow theme already applies the same styling to MUI's `Button` and `TextField` inside `InflowProvider`, so use those directly. Both remain exported and will be removed in the next major version. See the Migration page in the showcase.

### Changed
- Small inputs (`size="small"`, 40px) use 14px text, and small input labels use 14px (library-facing).
- `Select` and `FormControl` default to `size="small"`, consistent with `TextField` (library-facing).
- `body1` letter spacing is `0` instead of `0.03125rem` (library-facing).
- `Button` `size="large"` is now 48px tall with 1rem text. It was previously identical to `size="medium"` (library-facing).
- `Dialog` defaults to `maxWidth="xs"` and a 444px-wide paper that stays within the viewport on small screens (library-facing).
- `ThemedBreadcrumbs`: every item, including the last, is now a primary-blue link with an always-visible underline. The `bar` separator is a 1px primary-blue line instead of a `|` character, and the current page is no longer rendered as plain text with `aria-current="page"` (library-facing).
- Showcase-only: demos, guidelines, and pre-rendered examples use MUI `Button` and `TextField` in place of the deprecated wrappers, input demos default to `size="small"`, and the dialog Cancel button uses `variant="outlined"`.
- `DESIGN.md` now uses `outlineVariant` for field borders.

## [3.8.1] - 2026-09-30

### Fixed
- `ThemedChatPanel` renders user message text in a `div` instead of a `p` for better semantic structure.

## [3.8.0] - 2026-09-25

### Added
- `ThemedChatPanel` composer variants: a single "add" control, a filled send button, and outlined chip-style action buttons.
- Animated typing indicator in the chat panel.
- `ThemedChatAccordion` reasoning trigger styling and optional per-step status icons for the reasoning-steps disclosure.
- `ThemedRightPanel` push mode now offsets itself below the 64px global header so the panel does not overlap the app chrome (library-facing).
- Showcase-only: per-assistant chat fixtures, playground toggles, and multi-stage expand examples.
- Showcase-only: components and demos aligned with the latest design-system guidance.

### Changed
- Updated `AGENTS.md` and Copilot instructions to clarify build and test expectations.

### Fixed
- Corrected the MUI style-override key from `MuiPickersDay` to `MuiPickerDay` in the inflow theme (library-facing).
- Showcase-only: updated `RightPanelDemo` `Stack` alignment for visual consistency.

### Tests
- Updated `RightPanelDemo` tests and adjusted dense `ThemedMenu` minimum-height expectations.

## [3.7.2] - 2026-09-21

### Fixed
- Showcase only: the displayed compatibility checkpoint tag is now derived from the installed `react` and `@mui/material` versions instead of a hardcoded value.

## [3.7.1] - 2026-09-21

### Changed
- Promoted `react19-mui9.4` to the current compatibility checkpoint (previously `react19-mui9.3`).
- Bumped the `@mui/material` and `@mui/icons-material` peer-style dependencies to `^9.4.0` to lock in the MUI 9.4 baseline.

### Fixed
- Fixed component-sidebar state handling to reset overrides during render, satisfying the `react-hooks/exhaustive-deps` lint rule.

## [3.7.0] - 2026-09-21

### Added
- Showcase reasoning states are embedded in the chat thread as a multi-turn conversation.
- `ThemedChatPanel` renders assistant content in a `div` so block-level React nodes display correctly.

### Changed
- Bumped many development and peer-aligned dependencies across React, MUI, Vite, Vitest, TypeScript-ESLint, AG Grid, and Playwright.

## [3.6.0] - 2026-09-21

### Added
- New `ThemedChatAccordion` component for chat reasoning steps.
- `ThemedChatPanel` gained a `hideHeader` prop for host-provided headers.
- Showcase demos for `ThemedChatAccordion` in the accordion and chat-panel pages.

### Changed
- `ComponentSidebar` now uses override-driven expansion state instead of manual expanded-state management.
- Updated Vitest and related test packages to 4.1.11.

## [3.5.1] - 2026-09-05

### Security
- Updated the locked Browserslist development dependency from 4.28.2 to 4.28.9 and its supporting browser data packages, resolving the high-severity npm audit finding.

## [3.5.0] - 2026-09-05

### Changed
- Declared the project Beta in the README and release guidance, including the light-only limitation and Semantic Versioning expectations for public APIs.
- Updated the showcase compatibility badge to React 19 / MUI 9.3 while keeping its displayed package version sourced from `package.json`.

### Fixed
- Fixed packaged CommonJS/SSR loading and added `npm run test:pack` as a packed ESM/CommonJS consumer regression gate in CI and the publishing workflow.

## [3.4.1] - 2026-08-19

### Security
- Pin patched floors for vulnerable transitive dev dependencies via `overrides`, resolving 10 open Dependabot alerts (2 high, 8 moderate): `react-router >= 7.18.2` (CSRF bypass, open redirect, constructor injection), `postcss >= 8.5.23` (sourceMappingURL path traversal / arbitrary `.map` disclosure), and `undici >= 7.29.0` (CRLF injection, cache-directive information disclosure, response desynchronization). These are build/test-tooling deps only — none ship in the published package. `npm audit` now reports 0 vulnerabilities and the floors are enforced on every install/CI run.

## [3.4.0] - 2026-08-19

### Added — ThemedChatPanel extended API
- **Streaming:** `isStreaming` + `onStop` props swap the Send control for a Stop control while a response is generating.
- **Typing indicator:** `isTyping` + `renderTypingIndicator` slot, with a default three-dot indicator.
- **Tool-message slot:** `renderToolMessage` renders `kind: 'tool'` messages; `renderMessageThread` lets the host own the full thread while still invoking DS tool/typing slots via `ThemedChatThreadRenderContext`.
- **Controlled composer:** `inputValue` / `onInputChange` / `onSendMessage`, `multiline` + `maxRows`, and `charLimit` enforcement. Plain Enter submits; in multiline mode Ctrl/Meta+Enter inserts a newline.
- **Attachments & tools:** `attachments` with per-item `status`/`progress`, `onAttachFile`, `onRemoveAttachment`, `renderAttachment`, and a `tools` menu with `onToolSelect`. Aggregate `uploadProgress` + `uploadProgressLabel` render a determinate progress bar gated on the `uploadProgress` prop.
- **Composer strings as props:** `inputPlaceholder`, `inputHint`, `creditsLabel` (string or `(used, total) => ReactNode`), `aiDisclaimer`, `userLabel`, `assistantLabel`, and all icon-button ARIA labels.
- **Composer metadata visibility:** new `showCredits` (defaults to whether `credits` is supplied), `showCharCount`, and `showInputHint` toggles let hosts hide the `Credits n/m` block, the `count / limit` counter, and the input hint line without clearing the underlying values.

### Changed
- Themed wrapper components aligned with the current Inflow design specs.
- `ChatPanelDemo` showcase exercises the extended `ThemedChatPanel` API.

### Fixed
- Composer keyboard parity: Shift+Enter submits (only Ctrl/Meta+Enter insert a newline in multiline mode), matching legacy `useSubmitOnEnter` behavior.

### Tests
- New `ThemedTable` and inflow-theme regression tests.

## [3.3.0] - 2026-08-17

### Added
- Interactive `PropsPlayground` on every ported component's showcase page: Badge, Accordion, Alert, Breadcrumbs, Tabs (themed branches) and AppNav, RightPanel, ChatPanel, DetailPanel (Case B pages).
- The panel components (`Right Panel`, `Chat Panel`, `Detail Panel`) now appear in the showcase sidebar under **Navigation** (previously in the hidden `layout` category).

### Fixed
- **Accordion spacing:** uniform 48px summary height and 14px content margin in both collapsed and expanded states (neutralizes MUI's default expanded bump), and details content gets 16px top padding so expanded content no longer sits flush against the header.

## [3.2.0] - 2026-08-17

### Added — 13 component families ported from the Inflow design system (rewritten for MUI 9)

New `Themed*` components, each with unit/a11y tests and a live showcase page. All are token-driven and dark-ready.

- **Feedback:** `ThemedAlert`, `ThemedToast` (per-severity inline banner; new `toastInfoBg` token)
- **Data display:** `ThemedAvatar` + `ThemedAvatarGroup`, `ThemedBadge`, `ThemedChip` (extended with `sm`/`md`/`lg` sizes, `leadingIcon`, and `filled-primary`/`outlined-primary` variants)
- **Navigation:** `ThemedAppNav` + `ThemedAppNavPlaceholder`, `ThemedBreadcrumbs`, `ThemedMenu`, `ThemedPageHeader`, `ThemedTabs` + `ThemedTabPanel` (with WAI-ARIA keyboard navigation)
- **Layout / panels:** `ThemedRightPanel` (push/overlay, resizable, `--infl-right-panel-width` host var), `ThemedChatPanel` (AI assistant), `ThemedDetailPanel` + `ThemedDetailPanelSection`
- **Disclosure:** `ThemedAccordion`

### Added — tokens & provider
- New `toastInfoBg` design token (light `#c9dcff`, dark `rgba(145,194,253,0.16)`), exposed as `--infl-toast-info-bg-color`.
- `renderWithInflow` test helper (`src/test/`) for rendering components under `InflowProvider`.

### Fixed — internal token contradictions
- `certaintyMedium` unified to `#ff9800`.
- `highlightYellow` unified to `#fff2cc`.
- `mandatoryRow`/`rowMandatory` unified to `#e6f1ff`; `MuiSnackbarContent` override now reads the token instead of a hardcoded value.

### Notes
- Ported components are rewritten against MUI 9 idioms (`slotProps`, `ownerState`, current prop names) — the source design-system code is used as a behavioral spec, never imported.
- Documented behavioral deviations from the source DS are logged in `docs/ports/MUI9_TOKEN_MAP.md` §7 (e.g. Tabs keyboard navigation, children-own-close in RightPanel).

## [3.1.0] - prior

Pre-existing release (provider, theme factories, tokens, AG Grid params, and the original Themed* wrappers).
