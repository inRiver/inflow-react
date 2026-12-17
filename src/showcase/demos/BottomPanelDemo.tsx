import { useMemo, useState } from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';
import {
  AllCommunityModule,
  ModuleRegistry,
  colorSchemeDark,
  themeQuartz,
  type ColDef,
  type SelectionChangedEvent,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { inflowGridThemeParams, inflowGridThemeParamsDark } from '../../ag-grid';
import CollectionsBookmarkOutlinedIcon from '@mui/icons-material/CollectionsBookmarkOutlined';
import { ThemedPageHeader } from '../../components/themed/ThemedPageHeader';
import { ThemedDetailPanel } from '../../components/themed/ThemedDetailPanel';
import { ThemedRightPanel } from '../../components/themed/ThemedRightPanel';
import { CodeBlock } from '../CodeBlock';
import { DemoFrame } from '../DemoFrame';

ModuleRegistry.registerModules([AllCommunityModule]);

const gridParams = { headerHeight: 40, rowHeight: 44, wrapperBorder: false, wrapperBorderRadius: 0 } as const;
const lightGridTheme = themeQuartz.withParams({ ...inflowGridThemeParams, ...gridParams });
const darkGridTheme = themeQuartz.withPart(colorSchemeDark).withParams({ ...inflowGridThemeParamsDark, ...gridParams });

const COLUMNS = Array.from({ length: 12 }, (_, index) => `Column ${index + 1}`);

const rowData = Array.from({ length: 12 }, (_, rowIndex) =>
  Object.fromEntries(COLUMNS.map((column, index) => [column, index === 0 ? `Row ${rowIndex + 1}` : 'Value'])),
);

const columnDefs: ColDef[] = COLUMNS.map((column) => ({ field: column, headerName: column, minWidth: 130 }));
const defaultColDef = { sortable: true, filter: true, resizable: true } as const;
const rowSelection = { mode: 'multiRow', checkboxes: true, headerCheckbox: true, enableClickSelection: true } as const;

const codeExample = `<ThemedRightPanel
  open={open}
  position="bottom" // sits over the page. Drag the handle up to see more columns.
  contained // demo only: keeps the panel inside the mock page instead of the viewport
  onClose={() => setOpen(false)}
  aria-label="Panel title"
>
  {({ requestClose }) => (
    <ThemedDetailPanel
      title="Panel title"
      subtitle="Subtitle"
      compact // title and actions in the header, no footer
      onClose={requestClose}
      actions={
        <>
          <Button size="small" variant="outlined" disabled={selectedCount === 0} onClick={handleApply}>Button</Button>
        </>
      }
    >
      {/* AG Grid with themeQuartz and the Inflow grid params. It scrolls inside the panel. */}
      <AgGridReact columnDefs={columnDefs} rowData={rowData} rowSelection={rowSelection} theme={gridTheme} />
    </ThemedDetailPanel>
  )}
</ThemedRightPanel>`;

export function BottomPanelDemo() {
  const [open, setOpen] = useState(true);
  const [selectedCount, setSelectedCount] = useState(0);
  const gridTheme = useTheme().palette.mode === 'dark' ? darkGridTheme : lightGridTheme;
  const getRowId = useMemo(() => ({ data }: { data: Record<string, string> }) => data['Column 1'], []);

  return (
    <>
      <DemoFrame title="Bottom panel">
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
          <Typography variant="body2">
            Use a bottom panel when the content is too wide for the right panel, such as a table with many columns. It
            sits over the page from the bottom edge with no backdrop. Drag the handle on its top edge up or down to
            change its height. Close it and use Open Panel to open it again.
          </Typography>
          <Box
            data-testid="bottom-panel-mock-page"
            sx={{
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              height: 600,
              mx: { md: -3 },
              minWidth: 560, // the frame scrolls sideways on narrow screens instead of squeezing the page header
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <ThemedPageHeader
              icon={<CollectionsBookmarkOutlinedIcon />}
              title="Page title"
              actions={[{ label: 'Open Panel', variant: 'filled', onClick: () => setOpen(true) }]}
            />
            <ThemedRightPanel
              open={open}
              position="bottom"
              contained
              variant="modal"
              aria-label="Panel title"
              onClose={() => setOpen(false)}
            >
              {({ requestClose }) => (
                <ThemedDetailPanel
                  title="Panel title"
                  subtitle="Subtitle"
                  compact
                  onClose={requestClose}
                  actions={
                    <>
                      <Button size="small" variant="outlined" disabled={selectedCount === 0} onClick={() => setOpen(false)}>
                        Button
                      </Button>
                    </>
                  }
                >
                  <Box sx={{ flex: '1 1 auto', minHeight: 160 }}>
                    <AgGridReact
                      columnDefs={columnDefs}
                      defaultColDef={defaultColDef}
                      getRowId={getRowId}
                      rowData={rowData}
                      rowSelection={rowSelection}
                      theme={gridTheme}
                      onSelectionChanged={(event: SelectionChangedEvent) =>
                        setSelectedCount(event.api.getSelectedRows().length)
                      }
                    />
                  </Box>
                </ThemedDetailPanel>
              )}
            </ThemedRightPanel>
          </Box>
        </Box>
      </DemoFrame>

      <CodeBlock language="tsx" code={codeExample} />
    </>
  );
}
