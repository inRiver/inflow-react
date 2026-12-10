import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { AutocompleteDemo } from './AutocompleteDemo';

// The demo renders many Autocompletes; under a full parallel run each test can take longer than the 5s default.
describe('AutocompleteDemo', { timeout: 20000 }, () => {
  it('renders the interactive autocomplete with its clear icon by default', () => {
    renderWithInflow(<AutocompleteDemo />);

    const interactive = screen.getByText('Autocomplete - Interactive').closest('section, div') as HTMLElement;
    expect(within(interactive.parentElement as HTMLElement).getAllByRole('combobox')[0]).toHaveValue('The Shawshank Redemption');
    expect(screen.getAllByTitle('Clear').length).toBeGreaterThan(0);
  });

  it('hides the clear icon on the interactive autocomplete when disableClearable is on', () => {
    renderWithInflow(<AutocompleteDemo />);

    const before = screen.getAllByTitle('Clear').length;
    fireEvent.click(screen.getByRole('checkbox', { name: 'disableClearable' }));

    expect(screen.getAllByTitle('Clear').length).toBe(before - 1);
  });

  it('shows a fixed "No clear icon" example in All States', () => {
    renderWithInflow(<AutocompleteDemo />);

    const frame = screen.getByText('All States').closest('.MuiPaper-root') as HTMLElement;
    const noClear = within(frame).getByLabelText('No clear icon');
    expect(noClear).toHaveValue('The Shawshank Redemption');
    expect(within(noClear.closest('.MuiAutocomplete-root') as HTMLElement).queryByTitle('Clear')).not.toBeInTheDocument();
    expect(within(frame).getAllByRole('combobox')).toHaveLength(5);
  });

  it('keeps individual chip removal when multiple and disableClearable are both on', () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'multiple' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'disableClearable' }));

    expect(screen.getAllByText('The Dark Knight').length).toBeGreaterThan(0);
  });

  it('shows a checkbox on each multi-select row and keeps the list open while picking', () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.keyDown(screen.getByLabelText('Categories'), { key: 'ArrowDown' });
    const listbox = screen.getByRole('listbox');
    const options = within(listbox).getAllByRole('option');
    expect(options).toHaveLength(6);
    options.forEach((option) => expect(within(option).getByRole('checkbox')).toBeInTheDocument());
    expect(within(options[0]).getByRole('checkbox')).toBeChecked();
    expect(within(options[2]).getByRole('checkbox')).not.toBeChecked();

    fireEvent.click(options[2]);

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(within(within(screen.getByRole('listbox')).getAllByRole('option')[2]).getByRole('checkbox')).toBeChecked();
  });

  it('shows a radio button on each single-select row with the current choice marked', () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.keyDown(screen.getByLabelText('Category'), { key: 'ArrowDown' });
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options).toHaveLength(6);
    expect(within(options[0]).getByRole('radio')).toBeChecked();
    expect(within(options[1]).getByRole('radio')).not.toBeChecked();
  });

  it('shows a checkbox on each row of the interactive list when multiple is on', () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'multiple' }));
    fireEvent.keyDown(screen.getByLabelText('Movies'), { key: 'ArrowDown' });

    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options.length).toBeGreaterThan(0);
    options.forEach((option) => expect(within(option).getByRole('checkbox')).toBeInTheDocument());
  });

  it('shows checkboxes on the "Multiple" state in All States', () => {
    renderWithInflow(<AutocompleteDemo />);

    const frame = screen.getByText('All States').closest('.MuiPaper-root') as HTMLElement;
    fireEvent.keyDown(within(frame).getByLabelText('Multiple'), { key: 'ArrowDown' });

    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    options.forEach((option) => expect(within(option).getByRole('checkbox')).toBeInTheDocument());
  });

  it('keeps the two chips and count on focus and updates them on Backspace', async () => {
    renderWithInflow(<AutocompleteDemo />);

    const input = screen.getByLabelText('Many categories');
    const root = input.closest('.MuiAutocomplete-inputRoot') as HTMLElement;
    const autocomplete = input.closest('.MuiAutocomplete-root') as HTMLElement;
    const chips = root.querySelectorAll('.MuiChip-root');
    expect(screen.getByText('+2')).toBeInTheDocument();
    expect(screen.getByText('+2')).toHaveAttribute('aria-hidden', 'true');
    expect(input).toHaveAccessibleDescription('2 more selected');
    expect(chips).toHaveLength(2);
    expect(getComputedStyle(autocomplete).maxWidth).toBe('100%');
    expect(getComputedStyle(autocomplete).width).toBe('320px');
    expect(getComputedStyle(root).flexWrap).toBe('nowrap');
    expect(getComputedStyle(input).minWidth).toBe('30px');
    chips.forEach((chip) => expect(getComputedStyle(chip).minWidth).toBe('0px'));
    expect(getComputedStyle(screen.getByText('+2')).flexShrink).toBe('0');

    await userEvent.click(input);
    expect(screen.getByText('+2')).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription('2 more selected');
    expect(root.querySelectorAll('.MuiChip-root')).toHaveLength(2);

    await userEvent.keyboard('{Backspace}');
    expect(screen.queryByText('+2')).not.toBeInTheDocument();
    // The compact header filter also shows a "+1", so look inside this field.
    expect(within(autocomplete).getByText('+1')).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription('1 more selected');
    expect(root.querySelectorAll('.MuiChip-root')).toHaveLength(2);
    expect(within(screen.getByRole('option', { name: 'Sports & outdoors' })).getByRole('checkbox')).not.toBeChecked();
  });

  it('shows a loading state, then the options, when the async list opens', async () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.keyDown(screen.getByLabelText('Category (async)'), { key: 'ArrowDown' });
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.getByText('Loading…')).toBeInTheDocument();

    await waitFor(() => expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(6));
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('shows unavailable options as disabled', () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.keyDown(screen.getByLabelText('Category (some unavailable)'), { key: 'ArrowDown' });
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options[4]).toHaveAttribute('aria-disabled', 'true');
    expect(options[0]).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('offers to add a typed value that is not in the list', () => {
    renderWithInflow(<AutocompleteDemo />);

    const input = screen.getByLabelText('Category (creatable)');
    fireEvent.change(input, { target: { value: 'Pet supplies' } });
    fireEvent.click(screen.getByRole('option', { name: 'Add "Pet supplies"' }));

    expect(input).toHaveValue('Pet supplies');
  });

  it('groups work areas under section headers and tells same-named rows apart by their path', () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.keyDown(screen.getByLabelText('Work areas'), { key: 'ArrowDown' });
    const listbox = screen.getByRole('listbox');
    ['Workflow', 'Team Work Areas', 'Completeness', 'Syndicate', 'Orchestrate'].forEach((section) =>
      expect(within(listbox).getByText(section)).toBeInTheDocument(),
    );
    const names = [
      'Team Work Areas › General',
      'Completeness › Product › Incomplete Products › General',
      'Completeness › Item › Incomplete Items › General',
      'Completeness › Media › Incomplete Media › General',
      'Syndicate › General',
    ];
    names.forEach((name) => expect(within(listbox).getByRole('option', { name })).toBeInTheDocument());
    expect(within(listbox).getAllByRole('option').filter((option) => option.textContent?.endsWith('General'))).toHaveLength(5);
    expect(within(listbox).getByText('Media › Incomplete Media')).toBeInTheDocument();
  });

  it('shows distinct qualified labels after selecting same-named work areas', () => {
    renderWithInflow(<AutocompleteDemo />);

    const input = screen.getByLabelText('Work areas');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: 'Team Work Areas › General' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveValue('Team Work Areas › General');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: 'Syndicate › General' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveValue('Syndicate › General');
  });

  it('searches work areas by their path', async () => {
    renderWithInflow(<AutocompleteDemo />);

    const input = screen.getByLabelText('Work areas');
    await userEvent.type(input, 'media general');

    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent('Media › Incomplete Media');
    expect(options[0]).toHaveAccessibleName('Completeness › Media › Incomplete Media › General');
  });

  it('shows the first pick and a +N on a multi-select filter and clears it in one click', () => {
    renderWithInflow(<AutocompleteDemo />);

    const input = screen.getByLabelText('User');
    const root = input.closest('.MuiAutocomplete-root') as HTMLElement;
    expect(within(root).getByText('Sandbox Designer')).toBeInTheDocument();
    expect(within(root).queryByText("Aisling O'Connell")).not.toBeInTheDocument();
    expect(within(root).getByText('+1')).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options).toHaveLength(4);
    expect(screen.queryByRole('option', { name: /select all/i })).not.toBeInTheDocument();
    fireEvent.click(options[2]);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(within(root).getByText('+2')).toBeInTheDocument();

    fireEvent.click(within(root).getByTitle('Clear'));
    expect(within(root).queryByText(/^\+\d/)).not.toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'All');
    expect(root.querySelector('.MuiAutocomplete-popupIndicator')).toBeInTheDocument();
    expect(input).toHaveAttribute('data-1p-ignore', 'true');
  });

  it('narrows a long-list filter by search, selects all matches, and clears it', () => {
    renderWithInflow(<AutocompleteDemo />);

    fireEvent.click(screen.getByRole('button', { name: /Project: \(No linked projects\)$/, hidden: true }));
    const dialog = screen.getByRole('presentation');
    const selectAll = within(dialog).getByRole('checkbox', { name: 'Select all' });
    expect((selectAll as HTMLInputElement).indeterminate).toBe(true);

    fireEvent.change(within(dialog).getByLabelText('Search projects'), { target: { value: 'Product' } });
    const group = within(dialog).getByRole('group', { name: 'Projects' });
    expect(within(group).getAllByRole('checkbox')).toHaveLength(4);
    expect((selectAll as HTMLInputElement).indeterminate).toBe(false);
    expect(selectAll).not.toBeChecked();

    fireEvent.click(selectAll);
    expect(selectAll).toBeChecked();
    expect(screen.getByRole('button', { name: /Project: \(No linked projects\) \+4/, hidden: true })).toBeInTheDocument();

    fireEvent.click(selectAll);
    expect(screen.getByRole('button', { name: /Project: \(No linked projects\)$/, hidden: true })).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('button', { name: /Project: All/, hidden: true })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Clear' })).toBeDisabled();
  });

  it('adds a tri-state "Select all" row to the filter variant that has one', () => {
    renderWithInflow(<AutocompleteDemo />);

    const input = screen.getByLabelText('Recipient');
    const root = input.closest('.MuiAutocomplete-root') as HTMLElement;
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const selectAll = () => within(screen.getByRole('option', { name: 'Select all' })).getByRole('checkbox') as HTMLInputElement;
    expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(5);
    expect(selectAll().indeterminate).toBe(true);

    fireEvent.click(screen.getByRole('option', { name: 'Select all' }));
    expect(within(root).queryByText(/^\+\d/)).not.toBeInTheDocument();
    expect(selectAll().indeterminate).toBe(false);
    expect(selectAll()).not.toBeChecked();

    fireEvent.click(screen.getByRole('option', { name: 'Select all' }));
    expect(within(root).getByText('+3')).toBeInTheDocument();
    expect(selectAll()).toBeChecked();

    fireEvent.click(screen.getByRole('option', { name: 'Select all' }));
    expect(within(root).queryByText(/^\+\d/)).not.toBeInTheDocument();
  });

  it('shows a compact header filter with a bold label, the first pick and a +N, and a clear icon', () => {
    renderWithInflow(<AutocompleteDemo />);

    const input = screen.getByLabelText('Tags');
    const root = input.closest('.MuiAutocomplete-root') as HTMLElement;
    expect(getComputedStyle(within(root).getByText('Tags:')).fontWeight).toBe('700');
    expect(within(root).getByText('Spring Campaign')).toBeInTheDocument();
    expect(within(root).queryByText('Summer Sale')).not.toBeInTheDocument();
    expect(within(root).getByText('+1')).toBeInTheDocument();
    expect(root.querySelector('.MuiAutocomplete-popupIndicator')).toBeInTheDocument();

    fireEvent.click(within(root).getByTitle('Clear'));
    expect(within(root).queryByText('+1')).not.toBeInTheDocument();
    expect(within(root).queryByText('Spring Campaign')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'All');
  });

  it('shows no clear icon on a required choice such as priority', () => {
    renderWithInflow(<AutocompleteDemo />);

    const priority = screen.getByLabelText('Priority');
    expect(priority).toHaveValue('Medium');
    expect(within(priority.closest('.MuiAutocomplete-root') as HTMLElement).queryByTitle('Clear')).not.toBeInTheDocument();
  });

  describe('chips that fit', () => {
    afterEach(() => vi.restoreAllMocks());

    // jsdom has no layout, so give the field and its chips fixed widths.
    const mockWidths = (fieldWidth: number, chipWidth: number) => {
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('MuiAutocomplete-inputRoot') ? fieldWidth : 0;
      });
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('MuiChip-root') ? chipWidth : 0;
      });
    };

    it('shows every chip that fits in the field before adding a +N', () => {
      mockWidths(500, 100);
      renderWithInflow(<AutocompleteDemo />);

      const input = screen.getByLabelText('Recipient');
      const root = input.closest('.MuiAutocomplete-root') as HTMLElement;
      // Two picks need 212px and the field has more room than that, so both fit and there is no +N.
      expect(root.querySelectorAll('.MuiChip-root')).toHaveLength(2);
      expect(within(root).queryByText(/^\+\d/)).not.toBeInTheDocument();

      // All four picks need 424px: three chips and the room for the +1 fit, the fourth does not.
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.click(screen.getByRole('option', { name: 'Select all' }));
      fireEvent.click(screen.getByRole('option', { name: 'Select all' }));
      expect(root.querySelectorAll('.MuiChip-root')).toHaveLength(3);
      expect(within(root).getByText('+1')).toBeInTheDocument();
    });

    it('always keeps at least one chip, even in a very narrow field', () => {
      mockWidths(150, 200);
      renderWithInflow(<AutocompleteDemo />);

      const root = screen.getByLabelText('Recipient').closest('.MuiAutocomplete-root') as HTMLElement;
      expect(root.querySelectorAll('.MuiChip-root')).toHaveLength(1);
      expect(within(root).getByText('+1')).toBeInTheDocument();
    });
  });
});
