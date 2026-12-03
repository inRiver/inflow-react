import { useState } from 'react';
import { IconButton, InputAdornment, Popover, TextField } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickerDay, type PickerDayProps } from '@mui/x-date-pickers/PickerDay';
import dayjs, { type Dayjs } from 'dayjs';
import { formatDate } from '../../datetime';

interface RangeDayProps extends PickerDayProps {
  rangeStart?: Dayjs | null;
  rangeEnd?: Dayjs | null;
}

// Tints the days between the start and end dates and marks both ends as selected, as the MUI X Pro DateRangePicker does.
function RangeDay({ rangeStart, rangeEnd, day, outsideCurrentMonth, ...other }: RangeDayProps) {
  const isEnd = Boolean((rangeStart && day.isSame(rangeStart, 'day')) || (rangeEnd && day.isSame(rangeEnd, 'day')));
  const inRange = Boolean(rangeStart && rangeEnd && !outsideCurrentMonth && !day.isBefore(rangeStart, 'day') && !day.isAfter(rangeEnd, 'day'));
  return (
    <PickerDay
      {...other}
      day={day}
      outsideCurrentMonth={outsideCurrentMonth}
      selected={isEnd}
      sx={inRange && !isEnd ? (theme: Theme) => ({ backgroundColor: alpha(theme.palette.primary.main, 0.12), borderRadius: 0 }) : undefined}
    />
  );
}

const show = (value: Dayjs | null) => (value ? formatDate(value.toDate()) : '');

/**
 * One input for a date range. Clicking it opens a calendar: the first click sets the start, the second sets the end
 * (a second click before the start swaps them) and closes it. The free pickers have no range field, so the text
 * cannot be typed; typing a range needs MUI X Pro's `SingleInputDateRangeField`.
 */
export function DateRangeFields() {
  const [start, setStart] = useState<Dayjs | null>(dayjs('2024-01-08'));
  const [end, setEnd] = useState<Dayjs | null>(dayjs('2024-01-19'));
  const [open, setOpen] = useState(false);
  // The start picked in the open calendar while the end is still to come.
  const [pendingStart, setPendingStart] = useState<Dayjs | null>(null);
  const [fieldEl, setFieldEl] = useState<HTMLDivElement | null>(null);

  const close = () => {
    setOpen(false);
    setPendingStart(null);
  };
  const pick = (day: Dayjs) => {
    if (!pendingStart) {
      setPendingStart(day);
      return;
    }
    const [first, last] = day.isBefore(pendingStart, 'day') ? [day, pendingStart] : [pendingStart, day];
    setStart(first);
    setEnd(last);
    close();
  };

  const shownStart = pendingStart ?? start;
  const shownEnd = pendingStart ? null : end;
  const text = start && end ? `${show(start)} – ${show(end)}` : '';

  return (
    <>
      <TextField
        ref={setFieldEl}
        label="Date range"
        size="small"
        value={text}
        // Not readOnly: the theme gives read-only fields a grey tint, and this field should look like the other pickers.
        // The value is controlled, so typed characters are discarded.
        onChange={() => undefined}
        placeholder="Start – End"
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
          }
        }}
        sx={{ width: 300 }}
        slotProps={{
          htmlInput: { 'aria-haspopup': 'dialog', 'aria-expanded': open, sx: { cursor: 'pointer' } },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton size="small" edge="end" aria-label="Choose date range" onClick={() => setOpen(true)}>
                  <CalendarMonthIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <Popover
        open={open}
        anchorEl={fieldEl}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { role: 'dialog', 'aria-label': 'Choose date range', sx: { mt: 0.5 } } }}
      >
        <DateCalendar
          value={shownStart}
          onChange={(day) => day && pick(day)}
          slots={{ day: RangeDay as never }}
          slotProps={{ day: { rangeStart: shownStart, rangeEnd: shownEnd } as never }}
        />
      </Popover>
    </>
  );
}
