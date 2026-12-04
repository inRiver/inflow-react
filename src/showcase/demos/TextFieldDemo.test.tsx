import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { TextFieldDemo } from './TextFieldDemo';

describe('TextFieldDemo', () => {
  it('shows the removal notice and scenario frames', () => {
    renderWithInflow(<TextFieldDemo />);

    expect(screen.getByRole('alert')).toHaveTextContent('ThemedTextField was removed in 4.0.0.');
    expect(screen.getByRole('alert')).toHaveTextContent('Use MUI TextField from @mui/material directly inside InflowProvider');
    for (const title of ['Text Field - Interactive', 'All States', 'Read only - all inputs', 'Character limit']) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
  });

  it('renders the states', () => {
    renderWithInflow(<TextFieldDemo />);

    expect(screen.getByText('Incorrect entry.')).toBeInTheDocument();
  });

  it('shows each field state in the All States frame', () => {
    renderWithInflow(<TextFieldDemo />);

    const allStatesFrame = screen.getByText('All States').closest('.MuiPaper-root') as HTMLElement;
    const allStates = within(allStatesFrame);
    const defaultField = allStates.getByLabelText('Default');
    expect(defaultField).toBeEnabled();
    expect(defaultField).not.toHaveAttribute('readonly');
    expect(allStates.getByLabelText('Disabled')).toBeDisabled();
    expect(allStates.getByLabelText('Error')).toHaveAttribute('aria-invalid', 'true');
    expect(allStates.getByText('Incorrect entry.')).toBeInTheDocument();
    expect(allStates.getByLabelText('Focused').closest('.MuiInputBase-root')).toHaveClass('Mui-focused');
    expect(allStates.getByLabelText('Read only')).toHaveAttribute('readonly');
    expect(allStates.getByLabelText('Read only')).toHaveValue('SKU-48213');
    expect(allStates.getByLabelText('Disabled with value')).toBeDisabled();
    expect(allStates.getByLabelText('Disabled with value')).toHaveValue('SKU-48213');
  });

  it('renders a read-only field that can be focused and a disabled one that cannot', () => {
    renderWithInflow(<TextFieldDemo />);

    expect(screen.getByLabelText('Read only')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Disabled with value')).toBeDisabled();
  });

  it('styles read-only fields with a tint and default cursor, and leaves editable ones alone', () => {
    renderWithInflow(<TextFieldDemo />);

    const readOnlyRoot = screen.getByLabelText('Read only').closest('.MuiInputBase-root');
    const editableRoot = screen.getByLabelText('Default').closest('.MuiInputBase-root');
    expect(readOnlyRoot).toHaveStyle({ backgroundColor: 'rgb(241, 246, 254)', cursor: 'default' });
    expect(editableRoot).not.toHaveStyle({ backgroundColor: 'rgb(241, 246, 254)' });
  });

  it('toggles read-only and disabled from the interactive controls', () => {
    renderWithInflow(<TextFieldDemo />);

    const field = screen.getByLabelText('Label');
    expect(field).not.toHaveAttribute('readonly');

    fireEvent.click(screen.getByRole('checkbox', { name: 'readOnly' }));
    expect(field).toHaveAttribute('readonly');

    fireEvent.click(screen.getByRole('checkbox', { name: 'disabled' }));
    expect(field).toBeDisabled();
  });

  it('renders read-only versions of every input type', () => {
    renderWithInflow(<TextFieldDemo />);

    expect(screen.getByLabelText('Multiline')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Autocomplete')).toHaveAttribute('readonly');
    expect(screen.getByRole('group', { name: 'Date' })).toHaveClass('Mui-readOnly');
    expect(screen.getByLabelText('Filled')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Standard')).toHaveAttribute('readonly');
  });

  it('shows a live character count and caps the input at the limit', () => {
    renderWithInflow(<TextFieldDemo />);

    const field = screen.getByLabelText('Description (limit 100)');
    expect(field).toHaveAttribute('maxlength', '100');
    expect(screen.getByText('32/100')).toBeInTheDocument();

    fireEvent.change(field, { target: { value: 'Short' } });
    expect(screen.getByText('5/100')).toBeInTheDocument();
  });

  it('shows no counter and no cap when there is no limit', () => {
    renderWithInflow(<TextFieldDemo />);

    const field = screen.getByLabelText('Notes (no limit)');
    expect(field).not.toHaveAttribute('maxlength');
    expect(screen.getAllByText(/^\d+\/\d+$/)).toHaveLength(1);
  });
});
