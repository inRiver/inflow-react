import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { DialogDemo } from './DialogDemo';

describe('DialogDemo', () => {
  it('renders the static preview with Cancel before the primary action', () => {
    renderWithInflow(<DialogDemo />);

    expect(screen.getByText('Review product changes')).toBeInTheDocument();
    const cancel = screen.getAllByRole('button', { name: 'Cancel' })[0];
    const confirm = screen.getByRole('button', { name: 'Confirm' });
    expect(cancel.compareDocumentPosition(confirm) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('opens the interactive dialog with Cancel in its footer', async () => {
    renderWithInflow(<DialogDemo />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Open Dialog' })[0]);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });
});
