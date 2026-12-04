import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import type { InputBaseComponentProps } from '@mui/material/InputBase';
import { Box, Button, ClickAwayListener, FormControl, InputLabel, OutlinedInput, Paper, Popper, Typography } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickerDay, type PickerDayProps } from '@mui/x-date-pickers/PickerDay';
import dayjs, { type Dayjs } from 'dayjs';
import { formatDate } from '../../datetime';

const RangeContext = createContext<{ rangeStart: Dayjs | null; rangeEnd: Dayjs | null }>({ rangeStart: null, rangeEnd: null });
const TriggerContentContext = createContext({ valueId: '', text: '', placeholder: '' });

// The input slot is a real button, not an editable input. Only forward button-relevant props.
const RangeTrigger = forwardRef<HTMLButtonElement, InputBaseComponentProps>(function RangeTrigger(
  { id, className, style, disabled, onFocus, onBlur, onClick, onKeyDown, ...other }, ref,
) {
  const { valueId, text, placeholder } = useContext(TriggerContentContext);
  const ariaProps = Object.fromEntries(Object.entries(other).filter(([key]) => key.startsWith('aria-')));
  // MUI types the input slot's events as input events; this slot renders a button instead.
  const buttonHandlers = { onFocus, onBlur, onClick, onKeyDown } as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={ref}
      type="button"
      id={id}
      className={className}
      style={style}
      disabled={disabled}
      {...buttonHandlers}
      {...ariaProps}
    >
      <span
        id={valueId}
        style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}
      >
        {text || placeholder}
      </span>
      <CalendarMonthIcon aria-hidden fontSize="small" sx={{ color: 'action.active', flexShrink: 0 }} />
    </button>
  );
});

function RangeDay({ day, outsideCurrentMonth, ...other }: PickerDayProps) {
  const { rangeStart, rangeEnd } = useContext(RangeContext);
  const isEnd = Boolean((rangeStart && day.isSame(rangeStart, 'day')) || (rangeEnd && day.isSame(rangeEnd, 'day')));
  const inRange = Boolean(rangeStart && rangeEnd && !outsideCurrentMonth && !day.isBefore(rangeStart, 'day') && !day.isAfter(rangeEnd, 'day'));
  return (
    <PickerDay
      {...other}
      day={day}
      outsideCurrentMonth={outsideCurrentMonth}
      selected={isEnd}
      aria-selected={isEnd}
      sx={inRange && !isEnd ? { bgcolor: 'action.selected' } : undefined}
    />
  );
}

const flippedGapModifier = {
  name: 'offset',
  options: { offset: ({ placement }: { placement?: string }): [number, number] => [0, placement?.startsWith('top') ? 12 : 4] },
};

const show = (value: Dayjs | null) => (value ? formatDate(value.format('YYYY-MM-DD')) : '');

/** A showcase range composition; an editable range field requires MUI X Pro. */
export function DateRangeFields() {
  const [start, setStart] = useState<Dayjs | null>(dayjs('2024-01-08'));
  const [end, setEnd] = useState<Dayjs | null>(dayjs('2024-01-19'));
  const [open, setOpen] = useState(false);
  const [pendingStart, setPendingStart] = useState<Dayjs | null>(null);
  const [fieldEl, setFieldEl] = useState<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [dialogEl, setDialogEl] = useState<HTMLDivElement | null>(null);
  const id = useId();
  const labelId = `${id}-label`;
  const triggerId = `${id}-trigger`;
  const valueId = `${id}-value`;
  const dialogId = `${id}-dialog`;

  useEffect(() => {
    if (!open || !dialogEl) return;
    dialogEl.querySelector('[role="grid"]')?.setAttribute('aria-multiselectable', 'true');
  }, [open, dialogEl]);

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    setPendingStart(null);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  };
  const cancelAndClose = (restoreFocus = true) => close(restoreFocus);
  const commitAndClose = (first: Dayjs, last: Dayjs) => {
    setStart(first);
    setEnd(last);
    close(true);
  };
  const pick = (day: Dayjs) => {
    if (!pendingStart) {
      setPendingStart(day);
      return;
    }
    const [first, last] = day.isBefore(pendingStart, 'day') ? [day, pendingStart] : [pendingStart, day];
    commitAndClose(first, last);
  };

  const shownStart = pendingStart ?? start;
  const shownEnd = pendingStart ? null : end;
  const text = start && end ? `${show(start)} – ${show(end)}` : '';

  return (
    <>
      <FormControl ref={setFieldEl} size="small" sx={{ width: 300, maxWidth: '100%' }}>
        <InputLabel id={labelId} htmlFor={triggerId} shrink>Date range</InputLabel>
        <TriggerContentContext.Provider value={{ valueId, text, placeholder: 'Start – End' }}>
          <OutlinedInput
            id={triggerId}
            notched
            label="Date range"
            inputComponent={RangeTrigger}
            inputRef={triggerRef}
            inputProps={{
              'aria-labelledby': `${labelId} ${valueId}`,
              'aria-haspopup': 'dialog',
              'aria-expanded': open,
              'aria-controls': open ? dialogId : undefined,
              onClick: () => setOpen(true),
              onKeyDown: (event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault();
                  setOpen(true);
                }
              },
            }}
            sx={{
              '& .MuiOutlinedInput-input': {
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1,
                width: '100%', textAlign: 'left', border: 0,
                background: 'transparent', font: 'inherit', color: 'inherit', cursor: 'pointer',
              },
            }}
          />
        </TriggerContentContext.Provider>
      </FormControl>
      <Popper role="presentation" open={open} anchorEl={fieldEl} placement="bottom-start" modifiers={[flippedGapModifier]} sx={{ zIndex: (theme) => theme.zIndex.modal }}>
        <ClickAwayListener onClickAway={(event) => {
          if (!fieldEl?.contains(event.target as Node)) cancelAndClose(false);
        }}>
          <Paper
            ref={setDialogEl}
            id={dialogId}
            role="dialog"
            aria-label="Choose date range"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                cancelAndClose();
              }
            }}
          >
            <RangeContext.Provider value={{ rangeStart: shownStart, rangeEnd: shownEnd }}>
              <Typography variant="caption" color="text.secondary" aria-live="polite" sx={{ display: 'block', px: 2, pt: 2 }}>
                {pendingStart ? 'Choose end date' : 'Choose start date'}
              </Typography>
              <DateCalendar autoFocus views={['day']} value={shownStart} onChange={(day) => day && pick(day)} slots={{ day: RangeDay }} />
            </RangeContext.Provider>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
              <Button size="small" variant="outlined" onClick={() => cancelAndClose(true)}>Cancel</Button>
            </Box>
          </Paper>
        </ClickAwayListener>
      </Popper>
    </>
  );
}
