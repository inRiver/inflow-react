import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { GridOptions, SelectionChangedEvent } from 'ag-grid-community';
import { describe, expect, it, vi } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { BottomPanelDemo } from './BottomPanelDemo';

const gridMocks = vi.hoisted(() => ({ props: null as GridOptions | null }));

vi.mock('ag-grid-react', () => ({
  AgGridReact: (props: GridOptions) => {
    gridMocks.props = props;
    return <div data-testid="mock-grid" />;
  },
}));

describe('BottomPanelDemo', () => {
  it('shows a bottom panel open by default inside the mock page with no backdrop and the standard footer', async () => {
    renderWithInflow(<BottomPanelDemo />);

    const panel = await screen.findByRole('complementary', { name: 'Panel Title' });
    expect(panel).toHaveStyle({ bottom: '0px', height: '360px' });
    expect(screen.getByTestId('bottom-panel-mock-page')).toContainElement(panel);
    expect(screen.queryByTestId('right-panel-backdrop')).not.toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: 'Close detail panel' })).toBeInTheDocument();
    expect(within(panel).getByRole('separator', { name: 'Resize panel' })).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('shows the products in an AG Grid wide enough to scroll sideways', async () => {
    renderWithInflow(<BottomPanelDemo />);

    const panel = await screen.findByRole('complementary', { name: 'Panel Title' });
    expect(within(panel).getByTestId('mock-grid')).toBeInTheDocument();
    expect(gridMocks.props?.rowData).toHaveLength(12);
    expect(gridMocks.props?.columnDefs).toHaveLength(12);
    expect(gridMocks.props?.rowSelection).toMatchObject({ mode: 'multiRow', checkboxes: true });
  });

  it('keeps the primary disabled until a row is selected', async () => {
    renderWithInflow(<BottomPanelDemo />);

    const panel = await screen.findByRole('complementary', { name: 'Panel Title' });
    expect(within(panel).getByRole('button', { name: 'Button' })).toBeDisabled();

    act(() =>
      gridMocks.props?.onSelectionChanged?.({
        api: { getSelectedRows: () => [{ 'Column 1': 'Row 2' }] },
      } as unknown as SelectionChangedEvent),
    );
    expect(within(panel).getByRole('button', { name: 'Button' })).toBeEnabled();
  });

  it('closes with the X and opens again from the page header button', async () => {
    renderWithInflow(<BottomPanelDemo />);

    const panel = await screen.findByRole('complementary', { name: 'Panel Title' });
    fireEvent.click(within(panel).getByRole('button', { name: 'Close detail panel' }));
    await waitFor(() => expect(screen.queryByRole('complementary', { name: 'Panel Title' })).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Open Panel' }));
    expect(await screen.findByRole('complementary', { name: 'Panel Title' })).toBeInTheDocument();
  });
});
