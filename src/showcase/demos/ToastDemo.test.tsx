import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { ToastDemo } from './ToastDemo';

function selectSeverity(severity: string) {
  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'severity' }));
  fireEvent.click(screen.getByRole('option', { name: severity }));
}

describe('ToastDemo', () => {
  it('shows one banner and updates the title, message and action in the code example', () => {
    const { container } = renderWithInflow(<ToastDemo />);
    const code = container.querySelector('pre code');
    expect(screen.getByText('Toast - Interactive')).toBeInTheDocument();
    const toast = screen.getByRole('status');
    expect(toast).toHaveTextContent('Sync queued.');
    expect(toast).not.toHaveTextContent('Catalog');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Show title' }));
    expect(toast).toHaveTextContent('Catalog');
    expect(code).toHaveTextContent('title="Catalog"');
    expect(code).toHaveTextContent('View Details');

    selectSeverity('warning');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    const warning = screen.getByRole('alert');
    expect(warning).toHaveTextContent('Two products need review.');
    expect(code).toHaveTextContent('severity="warning"');
    expect(code).toHaveTextContent('Two products need review.');
    expect(code).not.toHaveTextContent('action=');
    fireEvent.click(within(warning).getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Restore Toast' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Two products need review.');
  });

  it('keeps sync details separate from undoing an archive', () => {
    renderWithInflow(<ToastDemo />, { providerProps: { mode: 'dark' } });
    fireEvent.click(screen.getByRole('button', { name: 'View Details' }));
    expect(screen.getByText(/The spring catalog will sync/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hide Details' }));
    expect(screen.queryByText(/The spring catalog will sync/)).not.toBeInTheDocument();

    selectSeverity('error');
    expect(screen.getByRole('alert')).toHaveTextContent('Sync failed.');
    fireEvent.click(screen.getByRole('button', { name: 'View Details' }));
    expect(screen.getByText(/missing the SKU column/)).toBeInTheDocument();

    selectSeverity('success');
    expect(screen.queryByText(/missing the SKU column/)).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Product archived.');
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Product restored to the catalog.')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Archive Again' }));
    expect(screen.getByRole('status')).toHaveTextContent('Product archived.');
  });
});
