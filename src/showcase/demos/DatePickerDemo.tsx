import { useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { type Dayjs } from 'dayjs';
import { InflowLocalizationProvider } from '../../datetime/client';
import { DateFilterDemoField } from './DateFilterField';
import { DemoFrame } from '../DemoFrame';
import { CodeBlock } from '../CodeBlock';
import { PropsPlayground } from '../PropsPlayground';
import type { PropSchema } from '../PropsPlayground';

export function DatePickerDemo() {
  const [props, setProps] = useState<Record<string, any>>({
    disabled: false,
    size: 'small',
  });
  const [value, setValue] = useState<Dayjs | null>(dayjs('2024-01-01'));

  const schema: PropSchema[] = [
    {
      name: 'disabled',
      type: 'boolean',
    },
    {
      name: 'size',
      type: 'select',
      options: ['small', 'medium'],
    },
  ];

  const codeExample = `
import { useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { InflowLocalizationProvider } from '@inriver/inflow-react/datetime/client';

// Needs the optional peers @mui/x-date-pickers and dayjs. <InflowProvider> is declared once at your app root.
// Locale and date order come from configureDateTime(...) or the provider props (props win) - see Content standards.
// The time zone is not applied to a date-only picker, so a date never moves to another day.
function BirthdayPicker() {
  const [value, setValue] = useState<Dayjs | null>(dayjs('2024-01-01'));

  return (
    <InflowLocalizationProvider>
      <DatePicker
        label="Birthday"
        value={value}
        onChange={setValue}
        disabled={${props.disabled}}
        slotProps={{ textField: { size: '${props.size}' } }}
      />
    </InflowLocalizationProvider>
  );
}`;

  return (
    <InflowLocalizationProvider>
      <DemoFrame title="Date Picker - Interactive">
        <DatePicker
          label="Birthday"
          value={value}
          disabled={props.disabled}
          slotProps={{ textField: { size: props.size } }}
          onChange={(newValue) => setValue(newValue)}
        />
      </DemoFrame>

      <PropsPlayground schema={schema} values={props} onChange={setProps} />

      <CodeBlock code={codeExample} language="tsx" />

      <DemoFrame title="All States">
        {/* A grid gives the same gap between columns and rows when the examples wrap, and keeps each field at the top of its cell. */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 3, alignItems: 'start' }}>
          <DatePicker label="Birthday" defaultValue={dayjs('2024-01-01')} slotProps={{ textField: { fullWidth: true } }} />
          <DatePicker label="Small" defaultValue={dayjs('2024-08-15')} slotProps={{ textField: { size: 'small', fullWidth: true } }} />
          <DatePicker label="Disabled" disabled defaultValue={dayjs('2024-01-01')} slotProps={{ textField: { fullWidth: true } }} />
        </Box>
      </DemoFrame>

      <DemoFrame title="Date filter (single date or range)">
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
            A compact filter for a date column. The trigger is just a filter icon, with a dot when a filter is
            active. Its tooltip and label give the applied value: &quot;Jan 1 – Feb 28&quot; for a range, &quot;Jan 1&quot;
            for one date, or &quot;All&quot;. The small popup has an operator (Between or On date), a From and To input
            or a single Date input, and Reset and Apply. Apply is the one action, an outlined secondary button.
            Switching to On date keeps the first date and drops the second. A To before From shows an error and Apply
            stays off. Dates compare by calendar day, both ends are included, and an empty cell never matches. Enter
            applies, Escape closes without applying, and focus returns to the icon.
          </Typography>
          <DateFilterDemoField />
        </Stack>
      </DemoFrame>
      <CodeBlock language="tsx" code={`// A showcase composition of the date picker. See DateFilterField in the showcase for the implementation.
// matchesDateFilter(model, cell) is the row rule: by calendar day, both ends included, empty cells never match.
// The model is { operator: 'inRange' | 'equals', from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' | null }.
const [model, setModel] = useState<DateFilterModel | null>(null);

<DateFilterField value={model} onChange={setModel} />
rows.filter((row) => matchesDateFilter(model, row.date))`} />
    </InflowLocalizationProvider>
  );
}
