import { Button, Card, CardContent, Container, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ThemedChip } from '../components/themed';

export function MigrationPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Stack spacing={4}>
        <Stack spacing={1.5}>
          <Typography variant="h3">Migration</Typography>
          <Typography variant="body1">
            Major-version upgrade guides for @inriver/inflow-react. Each guide includes before-and-after code examples
            and a raw Markdown companion for AI coding agents.
          </Typography>
        </Stack>

        <Card variant="outlined">
          <CardContent>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <ThemedChip label="Latest" size="small" color="primary" />
                <ThemedChip label="react19-mui9.6" size="small" variant="outlined" />
              </Stack>
              <Typography variant="h5">Inflow 3.x to 4.0.0</Typography>
              <Typography variant="body1">
                Removes deprecated ThemedButton, ThemedTextField, createDefaultTheme, defaultTheme, and ThemedChatPanel
                onSend; moves InflowLocalizationProvider to @inriver/inflow-react/datetime/client; adds RSC
                &apos;use client&apos; boundaries; and ships dual NodeNext .d.ts/.d.cts declarations.
              </Typography>
              <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
                <Button component={RouterLink} to="/migration/v3-to-v4" variant="contained">
                  Open 3.x to 4.0.0 guide
                </Button>
                <Button
                  component="a"
                  href={`${import.meta.env.BASE_URL}migration-v3-to-v4.md`}
                  target="_blank"
                  rel="noreferrer"
                  variant="outlined"
                >
                  Raw Markdown for AI agents
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h5">Additional resources</Typography>
              <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
                <Button component={RouterLink} to="/changelog" variant="text">
                  Changelog
                </Button>
                <Button component={RouterLink} to="/llms" variant="text">
                  llms.txt index
                </Button>
                <Button component={RouterLink} to="/cli" variant="text">
                  CLI docs (inflow docs migration)
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  );
}
