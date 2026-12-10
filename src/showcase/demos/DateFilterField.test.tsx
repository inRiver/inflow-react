import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithInflow } from '../../test/renderWithInflow';
import { InflowLocalizationProvider } from '../../datetime/client';
import { DateFilterField } from './DateFilterField';
import { formatDateFilter, matchesDateFilter, type DateFilterModel } from './dateFilter';

// Today is frozen so "this year" and the sample dates do not depend on when the suite runs.
beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 5, 15, 12) }));
afterEach(() => vi.useRealTimers());

const range: DateFilterModel = { operator: 'inRange', from: '2026-01-01', to: '2026-02-28' };

describe('matchesDateFilter', () => {
  it('matches a single date by calendar day, whatever the time of day', () => {
    const on: DateFilterModel = { operator: 'equals', from: '2026-01-10', to: null };
    expect(matchesDateFilter(on, '2026-01-10')).toBe(true);
    expect(matchesDateFilter(on, new Date(2026, 0, 10, 23, 59))).toBe(true);
    expect(matchesDateFilter(on, new Date(2026, 0, 10, 0, 0))).toBe(true);
    expect(matchesDateFilter(on, '2026-01-11')).toBe(false);
    expect(matchesDateFilter(on, '2026-01-09')).toBe(false);
  });

  it('includes both ends of a range and excludes the days outside it', () => {
    expect(matchesDateFilter(range, '2026-01-01')).toBe(true);
    expect(matchesDateFilter(range, '2026-02-28')).toBe(true);
    expect(matchesDateFilter(range, new Date(2026, 1, 28, 23, 59))).toBe(true);
    expect(matchesDateFilter(range, '2025-12-31')).toBe(false);
    expect(matchesDateFilter(range, '2026-03-01')).toBe(false);
  });

  it('never matches an empty cell, and passes everything when there is no filter', () => {
    expect(matchesDateFilter(range, null)).toBe(false);
    expect(matchesDateFilter(range, undefined)).toBe(false);
    expect(matchesDateFilter(range, '')).toBe(false);
    expect(matchesDateFilter(null, null)).toBe(true);
  });
});

describe('formatDateFilter', () => {
  it('formats a range, a single date and an inactive filter, with the year only outside this year', () => {
    expect(formatDateFilter(range)).toBe('Jan 1 – Feb 28');
    expect(formatDateFilter({ operator: 'equals', from: '2026-01-01', to: null })).toBe('Jan 1');
    expect(formatDateFilter({ operator: 'equals', from: '2024-01-01', to: null })).toBe('Jan 1, 2024');
    expect(formatDateFilter(null)).toBe('');
  });
});

describe('DateFilterField', { timeout: 20000 }, () => {
  const Harness = ({ initial = null, onApply }: { initial?: DateFilterModel | null; onApply?: (model: DateFilterModel | null) => void }) => {
    const [model, setModel] = useState<DateFilterModel | null>(initial);
    return (
      <InflowLocalizationProvider>
        <DateFilterField
          value={model}
          onChange={(next) => {
            setModel(next);
            onApply?.(next);
          }}
        />
        <output aria-label="Model">{JSON.stringify(model)}</output>
      </InflowLocalizationProvider>
    );
  };
  const trigger = (name: RegExp) => screen.getByRole('button', { name });
  const popup = () => screen.getByRole('dialog', { name: 'Date filter' });
  const typeDate = async (label: string, text: string) => {
    const group = within(popup()).getByRole('group', { name: label });
    const sections = within(group).getAllByRole('spinbutton');
    await userEvent.click(sections[0]);
    await userEvent.keyboard(text);
  };
  const model = () => JSON.parse(screen.getByLabelText('Model').textContent as string);

  it('labels the filter icon with the applied value, and "All" when nothing is applied', () => {
    const { unmount } = renderWithInflow(<Harness initial={range} />);
    expect(trigger(/Date filter: Jan 1 – Feb 28/)).toBeInTheDocument();
    expect(trigger(/Date filter:/).querySelector('.MuiBadge-invisible')).toBeNull();
    unmount();
    renderWithInflow(<Harness />);
    expect(trigger(/Date filter: All/)).toBeInTheDocument();
    expect(trigger(/Date filter:/).querySelector('.MuiBadge-invisible')).not.toBeNull();
  });

  it('opens with Between, From and To, and the footer buttons in order', async () => {
    renderWithInflow(<Harness initial={range} />);
    await userEvent.click(trigger(/Date filter:/));

    expect(within(popup()).getByRole('combobox', { name: 'Operator' })).toHaveTextContent('Between');
    expect(within(popup()).getByRole('group', { name: 'From' })).toBeInTheDocument();
    expect(within(popup()).getByRole('group', { name: 'To' })).toBeInTheDocument();
    const buttons = within(popup()).getAllByRole('button').filter((button) => ['Reset', 'Apply'].includes(button.textContent ?? ''));
    expect(buttons.map((button) => button.textContent)).toEqual(['Reset', 'Apply']);
    expect(buttons[0]).toHaveClass('MuiButton-text');
    expect(buttons[1]).toHaveClass('MuiButton-outlined', 'MuiButton-colorSecondary');
  });

  it('shows one Date input, and no second input, for On date, and keeps the first date', async () => {
    renderWithInflow(<Harness initial={range} />);
    await userEvent.click(trigger(/Date filter:/));
    await userEvent.click(within(popup()).getByRole('combobox', { name: 'Operator' }));
    await userEvent.click(screen.getByRole('option', { name: 'On date' }));

    expect(within(popup()).getByRole('group', { name: 'Date' })).toBeInTheDocument();
    expect(within(popup()).queryByRole('group', { name: 'To' })).not.toBeInTheDocument();
    expect(within(popup()).queryByRole('group', { name: 'From' })).not.toBeInTheDocument();
    expect(within(within(popup()).getByRole('group', { name: 'Date' })).getAllByRole('spinbutton').map((part) => part.textContent).join('')).toContain('2026');

    await userEvent.click(within(popup()).getByRole('button', { name: 'Apply' }));
    expect(model()).toEqual({ operator: 'equals', from: '2026-01-01', to: null });
    expect(trigger(/Date filter: Jan 1$/)).toBeInTheDocument();
  });

  it('applies a range, stores ISO dates, and closes the popup', async () => {
    const onApply = vi.fn();
    renderWithInflow(<Harness onApply={onApply} />);
    await userEvent.click(trigger(/Date filter:/));
    await typeDate('From', '01012026');
    await typeDate('To', '02282026');
    await userEvent.click(within(popup()).getByRole('button', { name: 'Apply' }));

    expect(onApply).toHaveBeenCalledWith({ operator: 'inRange', from: '2026-01-01', to: '2026-02-28' });
    expect(screen.queryByRole('dialog', { name: 'Date filter' })).not.toBeInTheDocument();
    expect(trigger(/Date filter: Jan 1 – Feb 28/)).toBeInTheDocument();
  });

  it('shows an inline error and does not apply when To is before From', async () => {
    const onApply = vi.fn();
    renderWithInflow(<Harness onApply={onApply} />);
    await userEvent.click(trigger(/Date filter:/));
    await typeDate('From', '02282026');
    await typeDate('To', '01012026');

    expect(within(popup()).getByText('To must be on or after From')).toBeInTheDocument();
    expect(within(popup()).getByRole('button', { name: 'Apply' })).toBeDisabled();
    fireEvent.submit(popup().querySelector('form') as HTMLFormElement);
    expect(onApply).not.toHaveBeenCalled();
    expect(popup()).toBeInTheDocument();
  });

  it('resets the inputs and the filter, and closes', async () => {
    const onApply = vi.fn();
    renderWithInflow(<Harness initial={range} onApply={onApply} />);
    await userEvent.click(trigger(/Date filter:/));
    await userEvent.click(within(popup()).getByRole('button', { name: 'Reset' }));

    expect(onApply).toHaveBeenCalledWith(null);
    expect(screen.queryByRole('dialog', { name: 'Date filter' })).not.toBeInTheDocument();
    expect(trigger(/Date filter: All/)).toBeInTheDocument();
  });

  it('applies on Enter, and Escape closes without applying and returns focus to the trigger', async () => {
    const onApply = vi.fn();
    renderWithInflow(<Harness onApply={onApply} />);
    const button = trigger(/Date filter:/);
    await userEvent.click(button);
    await typeDate('From', '01012026');
    await typeDate('To', '02282026');
    await userEvent.keyboard('{Escape}');

    expect(onApply).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog', { name: 'Date filter' })).not.toBeInTheDocument();
    expect(button).toHaveFocus();

    await userEvent.click(button);
    await typeDate('From', '01012026');
    await typeDate('To', '02282026');
    await userEvent.keyboard('{Enter}');
    expect(onApply).toHaveBeenCalledWith({ operator: 'inRange', from: '2026-01-01', to: '2026-02-28' });
  });

  it('tabs through the operator, the inputs, Reset and Apply', async () => {
    renderWithInflow(<Harness initial={range} />);
    await userEvent.click(trigger(/Date filter:/));
    within(popup()).getByRole('combobox', { name: 'Operator' }).focus();
    const from = within(popup()).getByRole('group', { name: 'From' });
    const to = within(popup()).getByRole('group', { name: 'To' });
    const stops: string[] = [];
    for (let step = 0; step < 16; step += 1) {
      await userEvent.tab();
      const active = document.activeElement as HTMLElement;
      const stop = from.contains(active) ? 'From' : to.contains(active) ? 'To' : (active.textContent ?? '');
      if (['From', 'To', 'Reset', 'Apply'].includes(stop) && stops[stops.length - 1] !== stop) stops.push(stop);
    }
    expect(stops.slice(0, 4)).toEqual(['From', 'To', 'Reset', 'Apply']);
  });
});
