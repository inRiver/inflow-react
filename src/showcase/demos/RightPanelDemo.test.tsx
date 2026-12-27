import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { CustomizationPlaygroundContext } from '../CustomizationPlaygroundContext';
import { RightPanelDemo } from './RightPanelDemo';

function selectScenario(name: string) {
  fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Scenario' }));
  fireEvent.click(screen.getByRole('option', { name }));
}

function selectCondition(panel: HTMLElement, label: string, option: string) {
  fireEvent.keyDown(within(panel).getByLabelText(label), { key: 'ArrowDown' });
  fireEvent.click(screen.getByRole('option', { name: option }));
}

vi.mock('ag-grid-react', () => ({
  AgGridReact: () => <div data-testid="mock-grid" />,
}));

describe('RightPanelDemo', () => {
  it('keeps a single page customization playground and a separate detail panel props section', () => {
    const { container } = renderWithInflow(
      <CustomizationPlaygroundContext.Provider
        value={{
          componentId: 'rightpanel',
          activeMethod: 'sx',
          valuesByMethod: {},
          onActiveMethodChange: vi.fn(),
          onValuesByMethodChange: vi.fn(),
        }}
      >
        <RightPanelDemo />
      </CustomizationPlaygroundContext.Provider>,
    );

    expect(container.querySelectorAll('#props')).toHaveLength(1);
    expect(container.querySelector('#props')).toContainElement(screen.getByText('Customization Playground'));
    expect(container.querySelector('#detail-panel-props')).toContainElement(screen.getByLabelText('Show footer actions'));
  });

  it('demonstrates a fixed wide modal overlay', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Default');
    fireEvent.click(screen.getByRole('button', { name: 'Open default' }));

    const panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    expect(panel).toHaveStyle({ width: '520px' });
    expect(screen.getByTestId('right-panel-backdrop')).toBeInTheDocument();
    expect(within(panel).queryByTestId('right-panel-resize-handle')).not.toBeInTheDocument();
  });

  it('demonstrates the query editor navigation-close behavior', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Query editor');
    fireEvent.click(screen.getByRole('button', { name: 'Open query editor' }));
    expect(await screen.findByRole('complementary', { name: 'Right panel example' })).toHaveStyle({ width: '520px' });

    act(() => window.dispatchEvent(new Event('hashchange')));

    await waitFor(() => expect(screen.queryByRole('complementary', { name: 'Right panel example' })).not.toBeInTheDocument());
  });

  it('shows the close button in the title row and Cancel before the primary in the footer', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Default');
    fireEvent.click(screen.getByRole('button', { name: 'Open default' }));

    const panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    expect(within(panel).getByRole('button', { name: 'Close detail panel' })).toBeInTheDocument();
    const cancel = within(panel).getByRole('button', { name: 'Cancel' });
    const save = within(panel).getByRole('button', { name: 'Save' });
    expect(cancel.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('create signal keeps the primary disabled until the mandatory field is filled', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Create signal');
    fireEvent.click(screen.getByRole('button', { name: 'Open create signal' }));

    const panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    expect(panel).toHaveStyle({ width: '520px' });
    expect(within(panel).getByRole('button', { name: 'Save Signal' })).toBeDisabled();

    fireEvent.change(within(panel).getByRole('textbox', { name: /Signal name/ }), { target: { value: 'Price drop' } });
    expect(within(panel).getByRole('button', { name: 'Save Signal' })).toBeEnabled();
  });

  it('create signal preserves the draft when returning from the assistant with the back arrow', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Create signal');
    fireEvent.click(screen.getByRole('button', { name: 'Open create signal' }));

    const panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    fireEvent.change(within(panel).getByRole('textbox', { name: /Signal name/ }), { target: { value: 'Price drop' } });
    selectCondition(panel, 'Attribute', 'Attribute B');
    selectCondition(panel, 'Condition', 'Contains');
    selectCondition(panel, 'Value', 'Value 2');
    fireEvent.click(within(panel).getByRole('button', { name: 'Open Query Assistant' }));
    expect(panel).toHaveStyle({ width: '520px' });
    expect(within(panel).getByTestId('themed-chat-panel')).toBeInTheDocument();
    expect(within(panel).getByText('Preview Query')).toBeInTheDocument();
    expect(within(panel).getByText('Edit Query')).toBeInTheDocument();

    fireEvent.click(within(panel).getByRole('button', { name: 'Back' }));
    expect(within(panel).getByRole('heading', { name: 'Create Signal' })).toBeInTheDocument();
    expect(within(panel).getByRole('textbox', { name: /Signal name/ })).toHaveValue('Price drop');
    expect(within(panel).getByLabelText('Attribute')).toHaveValue('Attribute B');
    expect(within(panel).getByLabelText('Condition')).toHaveValue('Contains');
    expect(within(panel).getByLabelText('Value')).toHaveValue('Value 2');
  });

  it('confirms discarding a condition-only edit and reopens with the original defaults', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Create signal');
    fireEvent.click(screen.getByRole('button', { name: 'Open create signal' }));
    const panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    fireEvent.keyDown(within(panel).getByLabelText('Condition'), { key: 'ArrowDown' });
    const list = screen.getByRole('listbox');
    const popup = list.closest('.MuiAutocomplete-popper')!;
    expect(Number(getComputedStyle(popup).zIndex)).toBeGreaterThan(Number(getComputedStyle(panel).zIndex));
    fireEvent.click(within(list).getByRole('option', { name: 'Is empty' }));
    fireEvent.click(within(panel).getByRole('button', { name: 'Cancel' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Discard' }));
    await waitFor(() => expect(panel).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Open create signal' }));
    const reopened = await screen.findByRole('complementary', { name: 'Right panel example' });
    expect(within(reopened).getByLabelText('Condition')).toHaveValue('Equals');
    expect(screen.getByLabelText('hasUnsavedChanges')).not.toBeChecked();
  });

  it('create signal resets to an empty form when closed from the assistant and reopened', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Create signal');
    fireEvent.click(screen.getByRole('button', { name: 'Open create signal' }));

    let panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    fireEvent.click(within(panel).getByRole('button', { name: 'Open Query Assistant' }));
    fireEvent.click(within(panel).getAllByRole('button', { name: /^Close/ })[0]);
    await waitFor(() => expect(screen.queryByRole('complementary', { name: 'Right panel example' })).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Open create signal' }));
    panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    expect(within(panel).getByRole('heading', { name: 'Create Signal' })).toBeInTheDocument();
    expect(within(panel).getByRole('textbox', { name: /Signal name/ })).toHaveValue('');
  });

  it('includes the bottom panel type demo below the right panel demo', async () => {
    renderWithInflow(<RightPanelDemo />);

    expect(screen.getByRole('heading', { name: 'Bottom panel type' })).toBeInTheDocument();
    expect(await screen.findByTestId('bottom-panel-mock-page')).toBeInTheDocument();
  });

  it('keeps the playground hasUnsavedChanges setting when a panel other than Create signal closes', async () => {
    renderWithInflow(<RightPanelDemo />);

    selectScenario('Default');
    fireEvent.click(screen.getByRole('button', { name: 'Open default' }));
    const panel = await screen.findByRole('complementary', { name: 'Right panel example' });
    fireEvent.click(screen.getByRole('checkbox', { name: 'hasUnsavedChanges' }));

    fireEvent.click(within(panel).getAllByRole('button', { name: /^Close/ })[0]);
    fireEvent.click(await screen.findByRole('button', { name: 'Discard' }));
    await waitFor(() => expect(screen.queryByRole('complementary', { name: 'Right panel example' })).not.toBeInTheDocument());

    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'hasUnsavedChanges' })).toBeChecked());
  });
});
