import { fireEvent, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ThemedDetailPageShell, type ThemedDetailPageShellProps } from '../../index';
import { renderWithInflow } from '../../test/renderWithInflow';

describe('ThemedDetailPageShell', () => {
  it('keeps bottom panels free of right-only props when passing them through the shell', async () => {
    type PanelProps = NonNullable<ThemedDetailPageShellProps['panel']>['panelProps'];
    const bottom: PanelProps = { open: true, onClose: vi.fn(), position: 'bottom', 'aria-label': 'Preview' };
    // @ts-expect-error The shell cannot forward a mode to a bottom panel.
    const withMode: PanelProps = { ...bottom, mode: 'push' };
    // @ts-expect-error The shell cannot forward a width to a bottom panel.
    const withWidth: PanelProps = { ...bottom, width: 'wide' };
    // @ts-expect-error The shell cannot forward a top offset to a bottom panel.
    const withOffset: PanelProps = { ...bottom, topOffset: 48 };
    expect([withMode, withWidth, withOffset]).toHaveLength(3);

    renderWithInflow(
      <ThemedDetailPageShell panel={{ panelProps: bottom, detailProps: { title: 'Preview' } }}>
        <main>Product details</main>
      </ThemedDetailPageShell>,
    );
    expect(await screen.findByRole('complementary', { name: 'Preview' })).toHaveStyle({ bottom: '0px' });
  });

  it.each(['light', 'dark'] as const)('renders page and controlled panel in %s mode', async (mode) => {
    const onClose = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const panel = {
      panelProps: { open: false, onClose, mode: 'push' as const, 'aria-label': 'Product editor' },
      detailProps: { title: 'Edit product', children: <button>Save</button> },
    };
    const { rerender } = renderWithInflow(
      <ThemedDetailPageShell ref={ref} panel={panel} sx={[{ maxWidth: '100%' }]}>
        <main aria-label="Product"><h1>Product details</h1></main>
      </ThemedDetailPageShell>,
      { providerProps: { mode } },
    );
    expect(screen.getByRole('main', { name: 'Product' })).toBeInTheDocument();
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(ref.current).toContainElement(screen.getByRole('main'));

    rerender(
      <ThemedDetailPageShell panel={{ ...panel, panelProps: { ...panel.panelProps, open: true } }}>
        <main aria-label="Product"><h1>Product details</h1></main>
      </ThemedDetailPageShell>,
    );
    expect(await screen.findByRole('complementary', { name: 'Product editor' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Edit product' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    const host = document.querySelector<HTMLElement>('[data-inflow-root]');
    await waitFor(() => expect(host?.style.getPropertyValue('--infl-right-panel-width')).toBe('400px'));
    fireEvent.click(screen.getByRole('button', { name: 'Close detail panel' }));
    expect(onClose).toHaveBeenCalledOnce();

    rerender(
      <ThemedDetailPageShell panel={panel}><main>Product details</main></ThemedDetailPageShell>,
    );
    await waitFor(() => expect(screen.queryByRole('complementary')).not.toBeInTheDocument());
    await waitFor(() => expect(host?.style.getPropertyValue('--infl-right-panel-width')).toBe('0px'));
  });

  it('routes detail close through the panel unsaved-changes guard', async () => {
    const onClose = vi.fn();
    renderWithInflow(
      <ThemedDetailPageShell panel={{
        panelProps: { open: true, onClose, mode: 'overlay', hasUnsavedChanges: true },
        detailProps: { title: 'Edit product', children: 'Changes' },
      }}>
        <main>Product details</main>
      </ThemedDetailPageShell>,
    );
    await screen.findByRole('complementary');
    fireEvent.click(screen.getByRole('button', { name: 'Close detail panel' }));
    expect(await screen.findByRole('heading', { name: 'Discard changes?' })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('renders without a panel', () => {
    renderWithInflow(<ThemedDetailPageShell><main>Details</main></ThemedDetailPageShell>);
    expect(screen.getByRole('main')).toHaveTextContent('Details');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});
