import { useState } from 'react';
import { Box, Button, Switch, TextField } from '@mui/material';
import { ThemedDetailPanel, ThemedDetailPanelSection } from '../../components/themed/ThemedDetailPanel';
import { CodeBlock } from '../CodeBlock';
import { DemoFrame } from '../DemoFrame';
import { PropsPlayground, type PropSchema } from '../PropsPlayground';

const codeExample = `import { ThemedDetailPanel, ThemedDetailPanelSection } from '@inriver/inflow-react';

<ThemedDetailPanel
  title="Edit Product"
  onClose={handleClose}
  actions={
    <>
      <Button variant="outlined" onClick={handleClose}>Cancel</Button>
      <Button variant="contained" disabled={!name} onClick={handleSave}>Save Changes</Button>
    </>
  }
>
  <ThemedDetailPanelSection title="Details">
    <TextField label="Product name" size="small" required value={name} onChange={handleName} fullWidth />
  </ThemedDetailPanelSection>
</ThemedDetailPanel>

// Secondary view: replaces the original in place, same width, back arrow in the header.
<ThemedDetailPanel title="Choose Catalog" onBack={showMainView} onClose={handleClose} actions={...} />`;

const detailPanelSchema: PropSchema[] = [
  { name: 'title', type: 'text' },
  { name: 'showActions', type: 'boolean', label: 'Show footer actions' },
  { name: 'showClose', type: 'boolean', label: 'Show close button' },
];

export function DetailPanelDemo() {
  const [playgroundProps, setPlaygroundProps] = useState<Record<string, unknown>>({
    title: 'Edit Product',
    showActions: true,
    showClose: true,
  });
  const [view, setView] = useState<'main' | 'secondary'>('main');
  const [name, setName] = useState('Canvas backpack');
  const [sku, setSku] = useState('BAG-1042');
  const [publish, setPublish] = useState(true);
  const [catalog, setCatalog] = useState('Spring collection');
  const title = typeof playgroundProps.title === 'string' ? playgroundProps.title : 'Edit Product';
  const showActions = playgroundProps.showActions === true;
  const showClose = playgroundProps.showClose === true;
  const onClose = showClose ? () => undefined : undefined;

  return (
    <>
      <DemoFrame title="Detail panel">
        <Box sx={{ height: 480, maxWidth: 480, border: 1, borderColor: 'divider', overflow: 'hidden' }}>
          {view === 'main' ? (
            <ThemedDetailPanel
              title={title}
              onClose={onClose}
              actions={showActions ? (
                <>
                  <Button variant="outlined">Cancel</Button>
                  <Button variant="contained" disabled={name.trim() === ''}>Save Changes</Button>
                </>
              ) : undefined}
            >
              <ThemedDetailPanelSection title="Details">
                <TextField
                  label="Product name"
                  size="small"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  fullWidth
                />
                <TextField label="SKU" size="small" value={sku} onChange={(event) => setSku(event.target.value)} fullWidth />
              </ThemedDetailPanelSection>
              <ThemedDetailPanelSection
                title="Publication"
                headerAction={
                  <Switch
                    checked={publish}
                    onChange={(event) => setPublish(event.target.checked)}
                    slotProps={{ input: { 'aria-label': 'Publish product' } }}
                  />
                }
              >
                <TextField label="Catalog" size="small" value={catalog} fullWidth slotProps={{ input: { readOnly: true } }} />
                <Box>
                  <Button variant="outlined" onClick={() => setView('secondary')}>Choose Catalog</Button>
                </Box>
              </ThemedDetailPanelSection>
            </ThemedDetailPanel>
          ) : (
            <ThemedDetailPanel
              title="Choose Catalog"
              onBack={() => setView('main')}
              onClose={onClose}
              actions={
                <>
                  <Button variant="outlined" onClick={() => setView('main')}>Cancel</Button>
                  <Button
                    variant="contained"
                    onClick={() => {
                      setCatalog('Summer collection');
                      setView('main');
                    }}
                  >
                    Apply
                  </Button>
                </>
              }
            >
              <ThemedDetailPanelSection title="Catalogs">
                <TextField label="Search catalogs" size="small" fullWidth />
              </ThemedDetailPanelSection>
            </ThemedDetailPanel>
          )}
        </Box>
      </DemoFrame>

      <PropsPlayground sectionId="detail-panel-props" schema={detailPanelSchema} values={playgroundProps} onChange={setPlaygroundProps} />

      <CodeBlock code={codeExample} language="tsx" />
    </>
  );
}
