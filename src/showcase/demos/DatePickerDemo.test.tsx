import { describe, expect, it } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent, { PointerEventsCheckLevel } from '@testing-library/user-event';
import { configureDateTime } from '../../datetime';
import { resetDateTimeConfig } from '../../datetime/formats';
import { renderWithInflow } from '../../test/renderWithInflow';
import { InflowLocalizationProvider } from '../../datetime/client';
import { DatePickerDemo } from './DatePickerDemo';
import { DateRangeFields } from './DateRangeFields';

const codeExample = () => document.querySelector('pre code') as HTMLElement;

// Renders multiple DatePickers and a DateCalendar; under a full parallel run a test can exceed the 5s default.
describe('DatePickerDemo', { timeout: 20000 }, () => {
  it('renders each frame', () => {
    renderWithInflow(<DatePickerDemo />);

    expect(screen.getByText('Date Picker - Interactive')).toBeInTheDocument();
    expect(screen.getByText('All States')).toBeInTheDocument();
    expect(screen.getByText('Date range (single input)')).toBeInTheDocument();
    const rangeCode = document.querySelectorAll('pre code')[1];
    expect(rangeCode).toHaveTextContent('showcase composition using the free @mui/x-date-pickers');
    expect(rangeCode).toHaveTextContent('DateCalendar + PickerDay');
    expect(rangeCode).toHaveTextContent('MUI X Pro DateRangePicker');
    expect(rangeCode).toHaveTextContent('SingleInputDateRangeField');
    expect(codeExample()).toHaveTextContent("import { InflowLocalizationProvider } from '@inriver/inflow-react/datetime/client';");
    expect(screen.getAllByDisplayValue('1/1/2024').length).toBeGreaterThan(0);
  });

  it('keeps the open calendar above page elements that have a z-index', () => {
    renderWithInflow(<DatePickerDemo />);

    fireEvent.click(screen.getAllByRole('button', { name: /choose date/i })[0]);

    const popper = screen.getByRole('dialog').closest('.MuiPopper-root') as HTMLElement;
    expect(getComputedStyle(popper).zIndex).toBe('1300');
  });

  it('applies the disabled playground control to the interactive picker and the code example', () => {
    renderWithInflow(<DatePickerDemo />);
    const frame = screen.getByText('Date Picker - Interactive').parentElement as HTMLElement;

    expect(within(frame).getByRole('button', { name: /choose date/i })).toBeEnabled();
    expect(codeExample()).toHaveTextContent('disabled={false}');

    fireEvent.click(screen.getByRole('checkbox', { name: 'disabled' }));

    expect(within(frame).getByRole('button', { name: /choose date/i })).toBeDisabled();
    within(frame)
      .getAllByRole('spinbutton')
      .forEach((section) => expect(section).toHaveAttribute('aria-disabled', 'true'));
    expect(codeExample()).toHaveTextContent('disabled={true}');
  });

  it('applies the size playground control to the interactive picker and the code example', () => {
    renderWithInflow(<DatePickerDemo />);
    const frame = screen.getByText('Date Picker - Interactive').parentElement as HTMLElement;

    expect(frame.querySelector('.MuiPickersInputBase-inputSizeSmall')).not.toBeNull();
    expect(codeExample()).toHaveTextContent("size: 'small'");

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'size' }));
    fireEvent.click(screen.getByRole('option', { name: 'medium' }));

    expect(frame.querySelector('.MuiPickersInputBase-inputSizeSmall')).toBeNull();
    expect(codeExample()).toHaveTextContent("size: 'medium'");
  });

  it('shows all three full-width picker states', () => {
    renderWithInflow(<DatePickerDemo />);
    const frame = screen.getByText('All States').parentElement as HTMLElement;
    for (const label of ['Birthday', 'Small', 'Disabled']) {
      const picker = within(frame).getByRole('group', { name: label });
      expect(picker.closest('.MuiPickersTextField-root')).toHaveClass('MuiFormControl-fullWidth');
    }
    expect(within(frame).getByRole('group', { name: 'Small' }).closest('.MuiPickersTextField-root')?.querySelector('.MuiPickersInputBase-inputSizeSmall')).not.toBeNull();
    const birthdayPicker = within(frame).getByRole('group', { name: 'Birthday' }).closest('.MuiPickersTextField-root') as HTMLElement;
    expect(within(birthdayPicker).getByRole('button', { name: /choose date/i })).toBeEnabled();
    const disabledPicker = within(frame).getByRole('group', { name: 'Disabled' }).closest('.MuiPickersTextField-root') as HTMLElement;
    expect(within(disabledPicker).getByRole('button', { name: /choose date/i })).toBeDisabled();
  });

  const renderRange = (inDemo = false) => {
    renderWithInflow(inDemo ? <DatePickerDemo /> : (
      <InflowLocalizationProvider>
        <DateRangeFields />
        <button type="button">Outside</button>
      </InflowLocalizationProvider>
    ));
    const frame = inDemo ? screen.getByText('Date range (single input)').parentElement as HTMLElement : document.body;
    const trigger = within(frame).getByRole('button', { name: /date range.*1\/8\/2024 – 1\/19\/2024/i });
    return { frame, trigger };
  };
  const dialog = () => screen.getByRole('dialog', { name: 'Choose date range' });
  const day = (number: number) => within(dialog()).getByRole('gridcell', { name: String(number) });

  it('uses a non-editable native button with label, value, and popup state', () => {
    const { frame, trigger } = renderRange(true);
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).not.toHaveAttribute('aria-controls');
    expect(within(frame).queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByText('Date range', { selector: 'label' })).toHaveAttribute('for', trigger.id);
  });

  it.each(['click', 'Enter', 'Space', 'ArrowDown'])('opens on %s and describes the popup', async (method) => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    const { trigger } = renderRange();
    if (method === 'click') await user.click(trigger);
    else {
      act(() => trigger.focus());
      await user.keyboard(method === 'Space' ? ' ' : `{${method}}`);
    }
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', dialog().id);
    expect(dialog()).not.toHaveAttribute('aria-modal');
    expect(dialog()).toContainElement(document.activeElement as HTMLElement);
    const popper = dialog().closest('.MuiPopper-root') as HTMLElement;
    expect(popper).toHaveAttribute('role', 'presentation');
    expect(getComputedStyle(popper).zIndex).toBe('1300');
    expect(within(dialog()).getByText('Choose start date')).toHaveAttribute('aria-live', 'polite');
    expect(within(dialog()).getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
    expect(day(8)).toHaveAttribute('aria-selected', 'true');
    expect(day(19)).toHaveAttribute('aria-selected', 'true');
    expect(day(10)).not.toHaveAttribute('aria-selected', 'true');
    expect(day(8)).toHaveClass('Mui-selected');
    expect(day(19)).toHaveClass('Mui-selected');
    if (method === 'click') {
      await user.click(trigger);
      expect(dialog()).toBeInTheDocument();
    }
  });

  it.each(['Escape', 'Cancel', 'click away'])('%s discards the draft and restores focus', async (dismissal) => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    const { trigger } = renderRange();
    await user.click(trigger);
    fireEvent.click(day(22));
    expect(within(dialog()).getByText('Choose end date')).toBeInTheDocument();
    expect(trigger).toHaveTextContent('1/8/2024 – 1/19/2024');

    if (dismissal === 'Escape') await user.keyboard('{Escape}');
    else if (dismissal === 'Cancel') await user.click(within(dialog()).getByRole('button', { name: 'Cancel' }));
    else await user.click(screen.getByRole('button', { name: 'Outside' }));

    expect(screen.queryByRole('dialog', { name: 'Choose date range' })).not.toBeInTheDocument();
    expect(trigger).toHaveTextContent('1/8/2024 – 1/19/2024');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).not.toHaveAttribute('aria-controls');
    if (dismissal === 'click away') expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
    else expect(trigger).toHaveFocus();
    await user.click(trigger);
    expect(within(dialog()).getByText('Choose start date')).toBeInTheDocument();
  });

  it.each([
    [22, 10, '1/10/2024 – 1/22/2024'],
    [15, 15, '1/15/2024 – 1/15/2024'],
  ])('commits selections %i then %i, including reverse and same-day ranges', async (first, last, expected) => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    const { trigger } = renderRange();
    await user.click(trigger);
    fireEvent.click(day(first));
    expect(trigger).toHaveTextContent('1/8/2024 – 1/19/2024');
    expect(within(dialog()).getByText('Choose end date')).toBeInTheDocument();
    fireEvent.click(day(last));
    expect(trigger).toHaveTextContent(expected);
    expect(screen.queryByRole('dialog', { name: 'Choose date range' })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('navigates months without clicking away and commits a cross-month range', async () => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never });
    const { trigger } = renderRange();
    await user.click(trigger);
    fireEvent.click(day(22));
    await user.click(within(dialog()).getByRole('button', { name: /next month/i }));
    expect(within(dialog()).getByText('Choose end date')).toBeInTheDocument();
    expect(within(dialog()).getByText('February 2024')).toBeInTheDocument();
    // The outgoing January grid can still be mounted during the month transition.
    const februaryDay = within(dialog()).getAllByRole('gridcell', { name: '10' })
      .find((cell) => new Date(Number(cell.dataset.timestamp)).getMonth() === 1);
    expect(februaryDay).toBeDefined();
    fireEvent.click(februaryDay!);
    expect(trigger).toHaveTextContent('1/22/2024 – 2/10/2024');
    expect(screen.queryByRole('dialog', { name: 'Choose date range' })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  }, 15000);

  it('keeps date-only range values on the same calendar day across configured time zones', () => {
    try {
      configureDateTime({ timeZone: 'America/New_York' });
      const { trigger } = renderRange();
      expect(trigger).toHaveTextContent('1/8/2024 – 1/19/2024');
    } finally {
      resetDateTimeConfig();
    }
  });
});
