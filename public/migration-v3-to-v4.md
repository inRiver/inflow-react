# Migrating `@inriver/inflow-react` from 3.x to 4.0.0

> Target release: `@inriver/inflow-react@4.0.0` (validated on React 19 and MUI 9.6 via `@inriver/inflow-react@react19-mui9.6`; peer range remains `@mui/material >=9.0.0 <10.0.0`).

## Install

```sh
npm install @inriver/inflow-react@4.0.0
# Or follow the React 19 / MUI 9.6 checkpoint:
npm install @inriver/inflow-react@react19-mui9.6
```

## Summary Matrix

| Change | 3.x API | 4.0.0 Replacement | Notes |
| --- | --- | --- | --- |
| Button wrapper removed | `ThemedButton`, `ThemedButtonProps`, `inflowVariant` | `Button`, `ButtonProps` from `@mui/material` | Drop `inflowVariant` on `ThemedButton` (do **not** touch `ThemedChip.inflowVariant`). |
| TextField wrapper removed | `ThemedTextField`, `ThemedTextFieldProps` | `TextField`, `TextFieldProps` from `@mui/material` | Keeps `outlined` and `small` defaults inside `InflowProvider`. |
| Default theme removed | `createDefaultTheme`, `defaultTheme` | `createInflowTheme` / `inflowTheme` (Inflow) or `createTheme` (plain MUI) | Add `inflow: getInflowPalette(mode)` if plain MUI still needs `theme.palette.inflow`. |
| Chat callback removed | `ThemedChatPanel` `onSend` | `onSendMessage(text)` | v4 invokes only `onSendMessage`. |
| Datetime provider split | `InflowLocalizationProvider` from `@inriver/inflow-react/datetime` | `@inriver/inflow-react/datetime/client` | Keep formatters, `configureDateTime`, and column fragments on `/datetime`. |
| RSC boundaries added | Root and `/datetime` had no `'use client'` banner | Root and `/datetime/client` carry `'use client'` | Keep value calls (`createInflowTheme()`, `inflowTokens.spacing.m`) in Client Components. |

## Search Checklist

Search your codebase before upgrading:

1. `ThemedButton`, `ThemedButtonProps`, and `inflowVariant` on `ThemedButton` (keep `ThemedChip.inflowVariant`).
2. `ThemedTextField` and `ThemedTextFieldProps`.
3. `createDefaultTheme` and `defaultTheme`.
4. `onSend` on `ThemedChatPanel`.
5. `InflowLocalizationProvider` and `InflowLocalizationProviderProps` imported from `@inriver/inflow-react/datetime`.
6. `createInflowTheme()`, `inflowTokens`, or other root value exports accessed inside React Server Components without `'use client'`.

## Codemod Recipes

### 1. `ThemedButton` -> MUI `Button`

`inflowVariant` on `ThemedButton` was a **boolean styling override**, not a variant selector. Drop `inflowVariant` for both `true`/omitted and `false`, and keep `variant` (`'contained'`, `'outlined'`, `'text'`; Inflow defaults `Button` to `'contained'`).

Before (v3):

```tsx
import { ThemedButton, type ThemedButtonProps } from '@inriver/inflow-react';

export function SaveActions(props: ThemedButtonProps) {
  return (
    <>
      <ThemedButton variant="contained" inflowVariant>Save</ThemedButton>
      <ThemedButton variant="outlined" inflowVariant={false} {...props}>Cancel</ThemedButton>
      <ThemedButton variant="text">Reset</ThemedButton>
    </>
  );
}
```

After (v4):

```tsx
import { Button, type ButtonProps } from '@mui/material';

export function SaveActions(props: ButtonProps) {
  return (
    <>
      <Button variant="contained">Save</Button>
      <Button variant="outlined" {...props}>Cancel</Button>
      <Button variant="text">Reset</Button>
    </>
  );
}
```

### 2. `ThemedTextField` -> MUI `TextField`

Before (v3):

```tsx
import { ThemedTextField, type ThemedTextFieldProps } from '@inriver/inflow-react';

export function EmailInput(props: ThemedTextFieldProps) {
  return (
    <ThemedTextField
      label="Email address"
      value={props.value}
      onChange={props.onChange}
      error={props.error}
      helperText={props.helperText}
    />
  );
}
```

After (v4):

```tsx
import { TextField, type TextFieldProps } from '@mui/material';

export function EmailInput(props: TextFieldProps) {
  return (
    <TextField
      label="Email address"
      value={props.value}
      onChange={props.onChange}
      error={props.error}
      helperText={props.helperText}
    />
  );
}
```

### 3. `createDefaultTheme` and `defaultTheme`

Before (v3):

```tsx
import { createDefaultTheme, defaultTheme } from '@inriver/inflow-react';

const customLight = defaultTheme;
const customDark = createDefaultTheme('dark');
```

After (v4):

```tsx
import { createTheme } from '@mui/material/styles';
import { createInflowTheme, getInflowPalette, inflowTheme } from '@inriver/inflow-react';

// 1. Full Inflow styling (recommended):
const fullLight = inflowTheme;
const fullDark = createInflowTheme('dark');

// 2. Plain MUI baseline (no Inflow palette):
const plainDark = createTheme({ palette: { mode: 'dark' } });

// 3. Plain MUI baseline that still includes theme.palette.inflow:
const plainWithInflowPalette = createTheme({
  palette: { mode: 'dark', inflow: getInflowPalette('dark') },
});
```

### 4. `ThemedChatPanel` `onSend` -> `onSendMessage`

Before (v3):

```tsx
import { ThemedChatPanel } from '@inriver/inflow-react';

<ThemedChatPanel onSend={() => submitDraft()} />
```

After (v4):

```tsx
import { ThemedChatPanel } from '@inriver/inflow-react';

<ThemedChatPanel onSendMessage={(text) => submitMessage(text)} />
// Or adapt a no-argument handler:
// <ThemedChatPanel onSendMessage={() => submitDraft()} />
```

### 5. Date and time entry points (`/datetime` vs `/datetime/client`)

Before (v3):

```tsx
import {
  configureDateTime,
  dateColumn,
  formatDate,
  InflowLocalizationProvider,
  type InflowLocalizationProviderProps,
} from '@inriver/inflow-react/datetime';
```

After (v4):

```tsx
import {
  configureDateTime,
  dateColumn,
  formatDate,
} from '@inriver/inflow-react/datetime';
import {
  InflowLocalizationProvider,
  type InflowLocalizationProviderProps,
} from '@inriver/inflow-react/datetime/client';
```

### 6. React Server Components (`'use client'` boundaries)

Before (v3 / broken in RSC):

```tsx
// app/page.tsx (Server Component)
import { InflowProvider, createInflowTheme, inflowTokens } from '@inriver/inflow-react';
import { formatDate } from '@inriver/inflow-react/datetime';

export default function Page() {
  const theme = createInflowTheme('light');
  return (
    <InflowProvider>
      <div style={{ padding: inflowTokens.spacing.m }}>{formatDate('2026-01-15')}</div>
    </InflowProvider>
  );
}
```

After (v4):

```tsx
// app/ClientShell.tsx
'use client';
import type { ReactNode } from 'react';
import { InflowProvider, inflowTokens } from '@inriver/inflow-react';

export function ClientShell({ children }: { children: ReactNode }) {
  return (
    <InflowProvider>
      <div style={{ padding: inflowTokens.spacing.m }}>{children}</div>
    </InflowProvider>
  );
}

// app/page.tsx (Server Component - stays server-side)
import { formatDate } from '@inriver/inflow-react/datetime';
import { ClientShell } from './ClientShell';

export default function Page() {
  return <ClientShell>{formatDate('2026-01-15')}</ClientShell>;
}
```
