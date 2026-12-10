import { describe, expect, it } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithInflow } from '../../test/renderWithInflow';
import { DatePickerDemo } from './DatePickerDemo';

const codeExample = () => document.querySelector('pre code') as HTMLElement;

// Renders multiple DatePickers and a DateCalendar; under a full parallel run a test can exceed the 5s default.
describe('DatePickerDemo', { timeout: 20000 }, () => {
  it('renders each frame', () => {
    renderWithInflow(<DatePickerDemo />);

    expect(screen.getByText('Date Picker - Interactive')).toBeInTheDocument();
    expect(screen.getByText('All States')).toBeInTheDocument();
    expect(screen.getByText('Date filter (single date or range)')).toBeInTheDocument();
    const filterCode = document.querySelectorAll('pre code')[1];
    expect(filterCode).toHaveTextContent('DateFilterField');
    expect(filterCode).toHaveTextContent('matchesDateFilter(model, row.date)');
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
});
