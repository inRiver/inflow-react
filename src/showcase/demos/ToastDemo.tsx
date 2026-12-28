import { useState } from 'react';
import { Button, Stack, Typography } from '@mui/material';
import { ThemedToast, type ThemedToastSeverity } from '../../components/themed/ThemedToast';
import { CodeBlock } from '../CodeBlock';
import { DemoFrame } from '../DemoFrame';
import { PropsPlayground } from '../PropsPlayground';
import type { PropSchema } from '../PropsPlayground';

const severityOptions: ThemedToastSeverity[] = ['info', 'success', 'warning', 'error'];

const examples: Record<ThemedToastSeverity, { message: string; details?: string }> = {
  info: { message: 'Sync queued.', details: 'The spring catalog will sync after the current import finishes.' },
  success: { message: 'Product archived.' },
  warning: { message: 'Two products need review.' },
  error: { message: 'Sync failed.', details: 'The import file is missing the SKU column. Add it and retry the sync.' },
};

const schema: PropSchema[] = [
  { name: 'severity', type: 'select', options: severityOptions },
  { name: 'title', type: 'boolean', label: 'Show title' },
];

function isToastSeverity(value: unknown): value is ThemedToastSeverity {
  return typeof value === 'string' && severityOptions.some((option) => option === value);
}

export function ToastDemo() {
  const [severity, setSeverity] = useState<ThemedToastSeverity>('info');
  const [showTitle, setShowTitle] = useState(false);
  const [preview, setPreview] = useState<'visible' | 'details' | 'dismissed' | 'restored'>('visible');

  const props = { severity, title: showTitle };
  const { message, details } = examples[severity];
  const action = severity === 'success'
    ? { label: 'Undo', onClick: () => setPreview('restored') }
    : details
      ? {
          label: preview === 'details' ? 'Hide Details' : 'View Details',
          onClick: () => setPreview(preview === 'details' ? 'visible' : 'details'),
        }
      : undefined;
  const codeExample = `import { ThemedToast } from '@inriver/inflow-react';

<ThemedToast
  severity="${severity}"
${showTitle ? '  title="Catalog"\n' : ''}  message="${message}"
${action ? `  action={{ label: '${action.label}', onClick: handleAction }}\n` : ''}  onClose={handleDismiss}
/>`;

  return (
    <>
      <DemoFrame title="Toast - Interactive">
        <Stack spacing={2} sx={{ width: '100%', alignItems: 'flex-start' }}>
          {preview === 'dismissed' || preview === 'restored' ? (
            <>
              {preview === 'restored' && <Typography variant="body2">Product restored to the catalog.</Typography>}
              <Button size="small" variant="text" onClick={() => setPreview('visible')}>
                {preview === 'restored' ? 'Archive Again' : 'Restore Toast'}
              </Button>
            </>
          ) : (
            <ThemedToast
              severity={severity}
              title={showTitle ? 'Catalog' : undefined}
              message={message}
              action={action}
              onClose={() => setPreview('dismissed')}
            />
          )}
          {preview === 'details' && <Typography variant="body2">{details}</Typography>}
          <Typography variant="body2">Change the severity to try a different catalog message.</Typography>
        </Stack>
      </DemoFrame>

      <PropsPlayground
        schema={schema}
        values={props}
        onChange={(values) => {
          if (isToastSeverity(values.severity) && values.severity !== severity) {
            setSeverity(values.severity);
            setPreview('visible');
          }
          setShowTitle(values.title === true);
        }}
      />

      <CodeBlock code={codeExample} language="tsx" />
    </>
  );
}
