import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Link,
  List,
  ListItem,
  ListItemText,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ThemedChip } from '../components/themed';
import { CodeBlock } from '../showcase/CodeBlock';

const installTarget = `npm install @inriver/inflow-react@4.0.0
# Or follow the React 19 / MUI 9.6 checkpoint:
npm install @inriver/inflow-react@react19-mui9.6`;

const summaryRows = [
  {
    id: 'button',
    change: 'Button wrapper',
    v3: 'ThemedButton, ThemedButtonProps, inflowVariant',
    v4: "Button, ButtonProps from '@mui/material'",
    scope: 'Breaking',
  },
  {
    id: 'textfield',
    change: 'TextField wrapper',
    v3: 'ThemedTextField, ThemedTextFieldProps',
    v4: "TextField, TextFieldProps from '@mui/material'",
    scope: 'Breaking',
  },
  {
    id: 'theme',
    change: 'Default theme helpers',
    v3: 'createDefaultTheme, defaultTheme',
    v4: 'createInflowTheme / inflowTheme, or createTheme (+ getInflowPalette)',
    scope: 'Breaking',
  },
  {
    id: 'chat',
    change: 'Chat send callback',
    v3: 'ThemedChatPanel onSend',
    v4: 'ThemedChatPanel onSendMessage(text)',
    scope: 'Breaking',
  },
  {
    id: 'datetime',
    change: 'Datetime provider',
    v3: "InflowLocalizationProvider from '/datetime'",
    v4: "InflowLocalizationProvider from '/datetime/client'",
    scope: 'Breaking',
  },
  {
    id: 'rsc',
    change: 'RSC boundaries',
    v3: 'No client directive on root / /datetime',
    v4: "'use client' on root and /datetime/client",
    scope: 'RSC',
  },
] as const;

const searchChecklist = [
  'ThemedButton, ThemedButtonProps, and inflowVariant on ThemedButton (ThemedChip still keeps inflowVariant)',
  'ThemedTextField and ThemedTextFieldProps',
  'createDefaultTheme and defaultTheme',
  'onSend on ThemedChatPanel',
  "InflowLocalizationProvider and InflowLocalizationProviderProps imported from '@inriver/inflow-react/datetime'",
  "createInflowTheme(), inflowTokens, or other root value exports accessed inside React Server Components without a 'use client' boundary",
];

const buttonBefore = `import { ThemedButton, type ThemedButtonProps } from '@inriver/inflow-react';

export function SaveActions(props: ThemedButtonProps) {
  return (
    <>
      <ThemedButton variant="contained" inflowVariant>Save</ThemedButton>
      <ThemedButton variant="outlined" inflowVariant={false} {...props}>Cancel</ThemedButton>
      <ThemedButton variant="text">Reset</ThemedButton>
    </>
  );
}`;

const buttonAfter = `import { Button, type ButtonProps } from '@mui/material';

export function SaveActions(props: ButtonProps) {
  return (
    <>
      <Button variant="contained">Save</Button>
      <Button variant="outlined" {...props}>Cancel</Button>
      <Button variant="text">Reset</Button>
    </>
  );
}`;

const textFieldBefore = `import { ThemedTextField, type ThemedTextFieldProps } from '@inriver/inflow-react';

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
}`;

const textFieldAfter = `import { TextField, type TextFieldProps } from '@mui/material';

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
}`;

const themeBefore = `import { createDefaultTheme, defaultTheme } from '@inriver/inflow-react';

const customLight = defaultTheme;
const customDark = createDefaultTheme('dark');`;

const themeAfter = `import { createTheme } from '@mui/material/styles';
import { createInflowTheme, getInflowPalette, inflowTheme } from '@inriver/inflow-react';

// 1. Full Inflow styling (recommended):
const fullLight = inflowTheme;
const fullDark = createInflowTheme('dark');

// 2. Plain MUI baseline (no Inflow palette):
const plainDark = createTheme({ palette: { mode: 'dark' } });

// 3. Plain MUI baseline that still includes theme.palette.inflow:
const plainWithInflowPalette = createTheme({
  palette: { mode: 'dark', inflow: getInflowPalette('dark') },
});`;

const chatBefore = `import { ThemedChatPanel } from '@inriver/inflow-react';

<ThemedChatPanel
  onSend={() => submitDraft()}
/>`;

const chatAfter = `import { ThemedChatPanel } from '@inriver/inflow-react';

<ThemedChatPanel
  onSendMessage={(text) => submitMessage(text)}
/>
// Or adapt a no-argument handler:
// <ThemedChatPanel onSendMessage={() => submitDraft()} />`;

const datetimeBefore = `import {
  configureDateTime,
  dateColumn,
  formatDate,
  InflowLocalizationProvider,
  type InflowLocalizationProviderProps,
} from '@inriver/inflow-react/datetime';`;

const datetimeAfter = `import {
  configureDateTime,
  dateColumn,
  formatDate,
} from '@inriver/inflow-react/datetime';
import {
  InflowLocalizationProvider,
  type InflowLocalizationProviderProps,
} from '@inriver/inflow-react/datetime/client';`;

const rscBefore = `// app/page.tsx (Server Component in Next.js App Router)
import { InflowProvider, createInflowTheme, inflowTokens } from '@inriver/inflow-react';
import { formatDate } from '@inriver/inflow-react/datetime';

export default function Page() {
  const theme = createInflowTheme('light');
  return (
    <InflowProvider>
      <div style={{ padding: inflowTokens.spacing.m }}>{formatDate('2026-01-15')}</div>
    </InflowProvider>
  );
}`;

const rscAfter = `// app/ClientShell.tsx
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
}`;

interface RecipeCardProps {
  id: string;
  tag: string;
  title: string;
  summary: string;
  beforeCode: string;
  afterCode: string;
  note?: string;
}

function RecipeCard({ id, tag, title, summary, beforeCode, afterCode, note }: RecipeCardProps) {
  return (
    <Card id={id} variant="outlined">
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="h5">{title}</Typography>
            <ThemedChip label={tag} size="small" variant="outlined" color={tag === 'Breaking' ? 'warning' : 'info'} />
          </Stack>
          <Typography variant="body1">{summary}</Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 2,
              alignItems: 'start',
            }}
          >
            <Stack spacing={1} sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2">Before (v3)</Typography>
              <CodeBlock code={beforeCode} language="tsx" />
            </Stack>
            <Stack spacing={1} sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2">After (v4)</Typography>
              <CodeBlock code={afterCode} language="tsx" />
            </Stack>
          </Box>
          {note && (
            <Typography variant="body2" color="text.secondary">
              {note}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function MigrationV3ToV4Page() {
  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Stack spacing={4}>
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <ThemedChip label="Inflow 3.x -> 4.0.0" size="small" color="primary" />
            <ThemedChip label="react19-mui9.6" size="small" variant="outlined" />
          </Stack>
          <Typography variant="h3">Migrating from Inflow 3.x to 4.0.0</Typography>
          <Typography variant="body1">
            Upgrade guide from @inriver/inflow-react 3.16.x to 4.0.0 (validated on React 19 and MUI 9.6 via the
            react19-mui9.6 checkpoint).
          </Typography>
          <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', pt: 0.5 }}>
            <Button
              component="a"
              href={`${import.meta.env.BASE_URL}migration-v3-to-v4.md`}
              target="_blank"
              rel="noreferrer"
              variant="outlined"
              size="small"
            >
              Raw Markdown for AI agents
            </Button>
            <Button component={RouterLink} to="/migration" variant="text" size="small">
              All migration guides
            </Button>
            <Button component={RouterLink} to="/changelog" variant="text" size="small">
              Changelog
            </Button>
          </Stack>
        </Stack>

        <Card variant="outlined">
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h5">At a glance</Typography>
              <TableContainer>
                <Table size="small" aria-label="Inflow 3 to 4 breaking changes summary">
                  <TableHead>
                    <TableRow>
                      <TableCell>Change</TableCell>
                      <TableCell>3.x</TableCell>
                      <TableCell>4.0.0</TableCell>
                      <TableCell>Scope</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {summaryRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>
                          <Link href={`#${row.id}`}>{row.change}</Link>
                        </TableCell>
                        <TableCell>{row.v3}</TableCell>
                        <TableCell>{row.v4}</TableCell>
                        <TableCell>{row.scope}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h5">Target and search checklist</Typography>
              <Alert severity="warning">
                4.0.0 removes previously deprecated wrappers and theme aliases, and moves InflowLocalizationProvider to
                @inriver/inflow-react/datetime/client.
              </Alert>
              <CodeBlock code={installTarget} language="sh" />
              <Typography variant="body1">Search your codebase for these removed symbols and imports:</Typography>
              <List disablePadding>
                {searchChecklist.map((item) => (
                  <ListItem key={item} disableGutters>
                    <ListItemText primary={item} />
                  </ListItem>
                ))}
              </List>
            </Stack>
          </CardContent>
        </Card>

        <RecipeCard
          id="button"
          tag="Breaking"
          title="ThemedButton to MUI Button"
          summary="Replace ThemedButton and ThemedButtonProps with Button and ButtonProps from @mui/material inside InflowProvider."
          beforeCode={buttonBefore}
          afterCode={buttonAfter}
          note="inflowVariant was a boolean styling override, not a variant selector: drop it for both true/omitted and false, and keep variant ('contained', 'outlined', or 'text'). Inflow defaults Button to contained when variant is omitted. Under InflowProvider, false never meant unthemed; check light and dark overrides if the app relied on wrapper-specific styling."
        />

        <RecipeCard
          id="textfield"
          tag="Breaking"
          title="ThemedTextField to MUI TextField"
          summary="Replace ThemedTextField and ThemedTextFieldProps with TextField and TextFieldProps from @mui/material inside InflowProvider."
          beforeCode={textFieldBefore}
          afterCode={textFieldAfter}
          note="Under InflowProvider, TextField keeps Inflow's outlined and small defaults; preserve any explicit variant or size overrides."
        />

        <RecipeCard
          id="theme"
          tag="Breaking"
          title="createDefaultTheme and defaultTheme"
          summary="Use createInflowTheme / inflowTheme for full Inflow styling, or MUI createTheme for an unthemed baseline."
          beforeCode={themeBefore}
          afterCode={themeAfter}
          note="createDefaultTheme previously included palette.inflow. If your app needs a plain MUI baseline that still exposes theme.palette.inflow, pass inflow: getInflowPalette(mode)."
        />

        <RecipeCard
          id="chat"
          tag="Breaking"
          title="ThemedChatPanel onSend to onSendMessage"
          summary="Replace the removed onSend callback with onSendMessage(text)."
          beforeCode={chatBefore}
          afterCode={chatAfter}
          note="4.0.0 invokes only onSendMessage. Attachment-only sends can still pass empty text."
        />

        <RecipeCard
          id="datetime"
          tag="Breaking"
          title="Date and time entry points"
          summary="Keep preferences, formatters, and AG Grid column fragments on the server-safe @inriver/inflow-react/datetime entry (requires only dayjs). Move InflowLocalizationProvider and InflowLocalizationProviderProps to @inriver/inflow-react/datetime/client (requires dayjs and @mui/x-date-pickers)."
          beforeCode={datetimeBefore}
          afterCode={datetimeAfter}
          note="On the server, pass request-specific options to formatters or provider props instead of calling configureDateTime per request, since it updates module-wide state. Import /datetime and /datetime/client in the same module format (ESM or CJS) when sharing configureDateTime state within one runtime."
        />

        <RecipeCard
          id="rsc"
          tag="RSC"
          title="React Server Components ('use client' boundaries)"
          summary="The package root (@inriver/inflow-react) and @inriver/inflow-react/datetime/client carry 'use client' boundaries, so root exports (including createInflowTheme and inflowTokens) are client-side in RSC. Keep /datetime and /ag-grid imports on the server."
          beforeCode={rscBefore}
          afterCode={rscAfter}
          note="A Server Component can render a Client Component wrapper such as ClientShell and pass serializable props or children, without becoming a Client Component itself."
        />

        <Card variant="outlined">
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h5">TypeScript NodeNext / Node16 and compatibility checkpoint</Typography>
              <Typography variant="body1">
                NodeNext and Node16 module resolution use dual .d.ts and .d.cts declarations with explicit relative
                specifiers across ESM and CommonJS exports. No app code changes are required for consumers already using
                package-root or subpath imports. The validated React 19 / MUI 9.6 checkpoint is react19-mui9.6 (peer
                range remains @mui/material &gt;=9.0.0 &lt;10.0.0).
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  );
}
