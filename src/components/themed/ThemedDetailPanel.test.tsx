import { Button, Switch } from '@mui/material';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { ThemedDetailPanel, ThemedDetailPanelSection } from './ThemedDetailPanel';
import { ThemedRightPanel } from './ThemedRightPanel';

describe('ThemedDetailPanel', () => {
  it('compact puts the actions in the header before the close button and has no footer', () => {
    renderWithInflow(
      <ThemedDetailPanel
        compact
        title="Compare products"
        subtitle="12 products"
        onClose={() => undefined}
        actions={<button>Apply Selection</button>}
      >
        Body
      </ThemedDetailPanel>,
    );

    const buttons = screen.getAllByRole('button').map((button) => button.textContent || button.getAttribute('aria-label'));
    expect(buttons).toEqual(['Apply Selection', 'Close detail panel']);
    expect(screen.getByText('12 products')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Compare products' })).toBeInTheDocument();
  });

  it('renders its title as an h6 and its children in the panel body', () => {
    renderWithInflow(
      <ThemedDetailPanel title="Edit product">
        <span>Product details</span>
      </ThemedDetailPanel>,
    );

    expect(screen.getByRole('heading', { level: 6, name: 'Edit product' })).toBeInTheDocument();
    expect(screen.getByText('Product details')).toBeInTheDocument();
  });

  it('calls onClose from its accessible close button', () => {
    const onClose = vi.fn();
    renderWithInflow(<ThemedDetailPanel title="Edit product" onClose={onClose} />);

    expect(screen.getByTestId('CloseOutlinedIcon')).toHaveAttribute('aria-hidden', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Close detail panel' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('omits the close button when onClose is not provided', () => {
    renderWithInflow(<ThemedDetailPanel title="Edit product" />);

    expect(screen.queryByRole('button', { name: 'Close detail panel' })).not.toBeInTheDocument();
  });

  it('shows a back arrow before the title only when onBack is provided', () => {
    const onBack = vi.fn();
    const { rerender } = renderWithInflow(<ThemedDetailPanel title="Edit product" onBack={onBack} onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Close detail panel' })).toBeInTheDocument();

    rerender(<ThemedDetailPanel title="Edit product" />);
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
  });

  it('names the back arrow from backAriaLabel', () => {
    const onBack = vi.fn();
    renderWithInflow(<ThemedDetailPanel title="Query Assistant" onBack={onBack} backAriaLabel="Back to Create Signal" />);

    fireEvent.click(screen.getByRole('button', { name: 'Back to Create Signal' }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
  });

  it('keeps the close button on the title row and the actions in the footer', () => {
    renderWithInflow(
      <ThemedDetailPanel
        title="Edit product"
        onClose={vi.fn()}
        actions={
          <>
            <Button variant="outlined">Cancel</Button>
            <Button variant="contained">Save</Button>
          </>
        }
      />,
    );

    const heading = screen.getByRole('heading', { level: 6, name: 'Edit product' });
    const close = screen.getByRole('button', { name: 'Close detail panel' });
    expect(heading.closest('div')?.parentElement).toContainElement(close);

    const buttons = screen.getAllByRole('button').map((button) => button.textContent || button.getAttribute('aria-label'));
    expect(buttons).toEqual(['Close detail panel', 'Cancel', 'Save']);
  });

  it('renders footer actions only when actions are provided', () => {
    const { rerender } = renderWithInflow(<ThemedDetailPanel title="Edit product" />);

    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();

    rerender(
      <ThemedDetailPanel title="Edit product" actions={<Button>Save</Button>} />,
    );

    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });
});

describe('ThemedDetailPanelSection', () => {
  it('renders the title, header action, and children', () => {
    renderWithInflow(
      <ThemedDetailPanelSection title="Publication" headerAction={<Switch slotProps={{ input: { 'aria-label': 'Publish product' } }} />}>
        <span>Publication details</span>
      </ThemedDetailPanelSection>,
    );

    expect(screen.getByText('Publication')).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Publish product' })).toBeInTheDocument();
    expect(screen.getByText('Publication details')).toBeInTheDocument();
  });

  it('omits the header row when title and headerAction are not provided', () => {
    renderWithInflow(
      <ThemedDetailPanelSection title={undefined}>
        <span>Section content</span>
      </ThemedDetailPanelSection>,
    );

    const content = screen.getByText('Section content');
    expect(content).toBeInTheDocument();
    expect(content.parentElement?.childElementCount).toBe(1);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});

describe('ThemedDetailPanel composed in ThemedRightPanel', () => {
  it('renders inside the panel with exactly one close control owned by the detail panel', () => {
    const onClose = vi.fn();
    renderWithInflow(
      <ThemedRightPanel open mode="overlay" onClose={onClose}>
        <ThemedDetailPanel title="Edit product" onClose={onClose}>
          <ThemedDetailPanelSection title="Details">
            <span>Body</span>
          </ThemedDetailPanelSection>
        </ThemedDetailPanel>
      </ThemedRightPanel>,
    );

    expect(screen.getByRole('heading', { level: 6, name: 'Edit product' })).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    // RightPanel owns no close button; the only close control is the DetailPanel's.
    const closeButtons = screen
      .getAllByRole('button')
      .filter((el) => /close/i.test(el.getAttribute('aria-label') ?? el.textContent ?? ''));
    expect(closeButtons).toHaveLength(1);
  });
});
