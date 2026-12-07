import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { Badge, Box, Button, IconButton, MenuItem, Popover, Stack, TextField, Tooltip, Typography } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { type Dayjs } from 'dayjs';
import { DATE_FILTER_OPERATORS, ISO, formatDateFilter, matchesDateFilter } from './dateFilter';
import type { DateFilterModel, DateFilterOperator } from './dateFilter';

const toDayjs = (iso: string | null) => (iso ? dayjs(iso) : null);
const toIso = (value: Dayjs | null) => (value?.isValid() ? value.format(ISO) : null);

/**
 * A compact column date filter: a filter icon (its label and tooltip carry the applied value) and a small popup with an operator,
 * one or two date inputs, and Reset / Apply. A showcase composition of the date picker and the filter rules for an AG Grid date column.
 */
export function DateFilterField({
  value,
  onChange,
}: {
  value: DateFilterModel | null;
  onChange: (next: DateFilterModel | null) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [operator, setOperator] = useState<DateFilterOperator>('inRange');
  const [from, setFrom] = useState<Dayjs | null>(null);
  const [to, setTo] = useState<Dayjs | null>(null);
  const id = useId();
  const range = operator === 'inRange';

  const open = (target: HTMLElement) => {
    setOperator(value?.operator ?? 'inRange');
    setFrom(toDayjs(value?.from ?? null));
    setTo(toDayjs(value?.to ?? null));
    setAnchor(target);
  };
  const close = () => setAnchor(null);

  // Switching operators keeps the first date and drops the second.
  const changeOperator = (next: DateFilterOperator) => {
    setOperator(next);
    if (next !== 'inRange') setTo(null);
  };

  const reversed = range && Boolean(from?.isValid() && to?.isValid() && to.isBefore(from, 'day'));
  const filled = range ? [from, to].filter(Boolean).length : [from].filter(Boolean).length;
  const complete = filled === 0 || filled === (range ? 2 : 1);
  const valid = [from, to].every((date) => date === null || date.isValid());
  const canApply = !reversed && complete && valid;

  const apply = (event?: FormEvent) => {
    event?.preventDefault();
    if (!canApply) return;
    onChange(from ? { operator, from: toIso(from), to: range ? toIso(to) : null } : null);
    close();
  };
  const reset = () => {
    onChange(null);
    close();
  };

  const text = formatDateFilter(value);

  return (
    <>
      <Tooltip title={`Date filter: ${text || 'All'}`}>
        <IconButton
          size="small"
          color={value ? 'primary' : 'default'}
          aria-label={`Date filter: ${text || 'All'}`}
          aria-haspopup="dialog"
          aria-expanded={Boolean(anchor)}
          aria-controls={anchor ? `${id}-popup` : undefined}
          onClick={(event) => open(event.currentTarget)}
        >
          {/* The dot marks an active filter. */}
          <Badge color="primary" variant="dot" invisible={!value}>
            <FilterListIcon fontSize="small" />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { id: `${id}-popup`, role: 'dialog', 'aria-label': 'Date filter', sx: { width: 260, maxWidth: '100%' } } }}
      >
        <Box component="form" noValidate onSubmit={apply} sx={{ p: 2 }}>
          <Stack spacing={2.5}>
            <TextField select size="small" label="Operator" value={operator} onChange={(event) => changeOperator(event.target.value as DateFilterOperator)}>
              {DATE_FILTER_OPERATORS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <DatePicker
              label={range ? 'From' : 'Date'}
              value={from}
              onChange={setFrom}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
            {range && (
              <DatePicker
                label="To"
                value={to}
                onChange={setTo}
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                    error: reversed,
                    helperText: reversed ? 'To must be on or after From' : undefined,
                  },
                }}
              />
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button size="small" variant="text" onClick={reset}>
                Reset
              </Button>
              <Button size="small" variant="outlined" color="secondary" type="submit" disabled={!canApply}>
                Apply
              </Button>
            </Box>
          </Stack>
        </Box>
      </Popover>
    </>
  );
}

const sampleDates = (year: number): (string | null)[] => [`${year}-01-01`, `${year}-01-15`, `${year}-02-28`, `${year}-03-01`, null];

/** The filter plus a few sample cells, so the day-level, inclusive-ends and empty-cell rules are visible. */
export function DateFilterDemoField() {
  const year = dayjs().year();
  const [model, setModel] = useState<DateFilterModel | null>({ operator: 'inRange', from: `${year}-01-01`, to: `${year}-02-28` });

  return (
    <Stack spacing={2}>
      <Box>
        <DateFilterField value={model} onChange={setModel} />
      </Box>
      <Box component="ul" aria-label="Sample cells" sx={{ m: 0, pl: 0, listStyle: 'none' }}>
        {sampleDates(year).map((cell) => (
          <Typography key={cell ?? 'empty'} component="li" variant="body2" color={matchesDateFilter(model, cell) ? 'text.primary' : 'text.disabled'}>
            {`${cell ? dayjs(cell).format('MMM D') : '(empty)'}: ${matchesDateFilter(model, cell) ? 'shown' : 'hidden'}`}
          </Typography>
        ))}
      </Box>
    </Stack>
  );
}
