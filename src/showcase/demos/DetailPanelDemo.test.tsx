import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { DetailPanelDemo } from './DetailPanelDemo';

describe('DetailPanelDemo', () => {
  it('renders the close button with the title and Cancel before the primary in the footer', () => {
    renderWithInflow(<DetailPanelDemo />);

    expect(screen.getByRole('heading', { name: 'Edit Product' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close detail panel' })).toBeInTheDocument();

    const cancel = screen.getByRole('button', { name: 'Cancel' });
    const save = screen.getByRole('button', { name: 'Save Changes' });
    expect(cancel.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('disables the primary while the mandatory field is empty and enables it once filled', () => {
    renderWithInflow(<DetailPanelDemo />);

    const name = screen.getByRole('textbox', { name: /Product name/ });
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled();

    fireEvent.change(name, { target: { value: '' } });
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();

    fireEvent.change(name, { target: { value: 'Canvas tote' } });
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
  });

  it.each(['Back', 'Cancel', 'Apply'])('preserves product edits on returning from Choose Catalog with %s', (action) => {
    renderWithInflow(<DetailPanelDemo />);

    fireEvent.change(screen.getByRole('textbox', { name: /Product name/ }), { target: { value: 'Canvas tote' } });
    fireEvent.change(screen.getByLabelText('SKU'), { target: { value: 'TOTE-417' } });
    fireEvent.click(screen.getByLabelText('Publish product'));
    fireEvent.click(screen.getByRole('button', { name: 'Choose Catalog' }));
    expect(screen.getByRole('heading', { name: 'Choose Catalog' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: action }));
    expect(screen.getByRole('heading', { name: 'Edit Product' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Product name/ })).toHaveValue('Canvas tote');
    expect(screen.getByLabelText('SKU')).toHaveValue('TOTE-417');
    expect(screen.getByLabelText('Publish product')).not.toBeChecked();
    expect(screen.getByLabelText('Catalog')).toHaveValue(action === 'Apply' ? 'Summer collection' : 'Spring collection');
  });

  it('removes the footer and close button from the playground toggles', () => {
    renderWithInflow(<DetailPanelDemo />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Show footer actions' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show close button' }));

    expect(screen.queryByRole('button', { name: 'Save Changes' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close detail panel' })).not.toBeInTheDocument();
  });
});
