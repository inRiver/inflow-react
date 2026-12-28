import { screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithInflow } from '../test/renderWithInflow';
import { demoRegistry, getComponentDocMeta } from '../showcase/demos/registry';
import { inflowTheme } from '../theme';
import { ComponentPage } from './ComponentPage';

// The Panels page opens a bottom panel with a grid by default. A stub keeps these page tests fast.
vi.mock('ag-grid-react', () => ({ AgGridReact: () => <div data-testid="mock-grid" /> }));

function renderPage(componentName: string) {
  return renderWithInflow(
    <MemoryRouter initialEntries={[`/components/${componentName}`]}>
      <Routes>
        <Route path="/components/:componentName" element={<ComponentPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

class StubIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', StubIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const sharedHeadings = ['When to use', 'When not to use', 'Related'];

describe('component page guidelines', () => {
  it.each(['pageheader', 'dialog', 'rightpanel'])(
    '%s uses the shared headings in its Guidelines section',
    (id) => {
      const sections = getComponentDocMeta(id, demoRegistry[id]).guidelineSections ?? [];
      const headings = sections.map((section) => section.heading);
      sharedHeadings.forEach((heading) => expect(headings).toContain(heading));
      expect(headings.indexOf('When to use')).toBeLessThan(headings.indexOf('When not to use'));
    },
  );

  it('renders the headed guidelines inside the Guidelines section, not under the demo', () => {
    renderPage('rightpanel');

    const guidelines = document.getElementById('guidelines') as HTMLElement;
    expect(within(guidelines).getByRole('heading', { name: 'Where actions go' })).toBeInTheDocument();
    expect(within(guidelines).getByRole('table', { name: 'Core rules' })).toBeInTheDocument();
    expect(within(guidelines).getByRole('table', { name: 'Panel scenarios' })).toBeInTheDocument();
    expect(within(guidelines).getAllByText(/Discard changes\?/, { selector: 'td' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('region', { name: 'Panel guidelines' })).not.toBeInTheDocument();
  });

  it('falls back to the category bullets for components without headed guidelines', () => {
    renderPage('chip');

    const guidelines = document.getElementById('guidelines') as HTMLElement;
    expect(within(guidelines).getByText(/baseline usage patterns/)).toBeInTheDocument();
  });

  it('keeps the right panel layouts recipe on the Panels page', () => {
    renderPage('rightpanel');

    expect(screen.getByText('Push, overlay and chat layouts')).toBeInTheDocument();
    expect(demoRegistry.rightpanelpattern).toBeUndefined();
  });

  it.each(['pageheader', 'dialog', 'rightpanel'])(
    'renders component-specific accessibility notes and known issues for %s',
    (id) => {
      renderPage(id);

      const accessibility = document.getElementById('accessibility') as HTMLElement;
      expect(within(accessibility).getByRole('heading', { name: 'Current behavior' })).toBeInTheDocument();
      expect(within(accessibility).getByRole('heading', { name: 'Known issues' })).toBeInTheDocument();
      expect(within(accessibility).queryByText(/follows the accessibility behavior of its underlying UI library/)).not.toBeInTheDocument();
    },
  );

  it('keeps the generic accessibility note for components without specific notes', () => {
    renderPage('chip');

    const accessibility = document.getElementById('accessibility') as HTMLElement;
    expect(within(accessibility).getByText(/follows the accessibility behavior/)).toBeInTheDocument();
  });

  it('documents that breadcrumbs replace the back action on the Page Header page', () => {
    renderPage('pageheader');

    const guidelines = document.getElementById('guidelines') as HTMLElement;
    expect(within(guidelines).getByRole('heading', { name: 'Breadcrumbs' })).toBeInTheDocument();
    expect(within(guidelines).getByText(/Breadcrumbs replace a back action/)).toBeInTheDocument();
  });

  it('documents the Text Field size set by the Inflow theme', () => {
    const sections = getComponentDocMeta('textfield', demoRegistry.textfield).guidelineSections;
    const variants = sections?.find((section) => section.heading === 'Variants')?.table;
    const size = inflowTheme.components?.MuiTextField?.defaultProps?.size;
    expect(variants?.rows.find(([variant]) => variant === 'Small size')?.[1].toLowerCase())
      .toContain(`${size} is the inflow default`);
  });

  it('shows the right panel reference tables inside the Guidelines section', () => {
    renderPage('rightpanel');

    const guidelines = document.getElementById('guidelines') as HTMLElement;
    expect(within(guidelines).getByRole('table', { name: 'Core rules' })).toBeInTheDocument();
    expect(within(guidelines).getByRole('table', { name: 'Panel scenarios' })).toBeInTheDocument();
    expect(within(guidelines).getAllByText(/Discard changes\?/, { selector: 'td' }).length).toBeGreaterThan(0);
  });

  it('combines the detail panel and bottom panel into the Panels page as panel types', () => {
    renderPage('rightpanel');

    const guidelines = document.getElementById('guidelines') as HTMLElement;
    expect(within(guidelines).getByRole('table', { name: 'Panel types' })).toBeInTheDocument();
    expect(within(guidelines).getByRole('heading', { name: 'Bottom panel' })).toBeInTheDocument();
    expect(within(guidelines).getByRole('heading', { name: 'Secondary views' })).toBeInTheDocument();
    expect(within(guidelines).getByText(/Use mode, width and topOffset only on right panels/)).toBeInTheDocument();
    const accessibility = document.getElementById('accessibility') as HTMLElement;
    expect(within(accessibility).getByText(/"Right panel" or "Bottom panel"/)).toBeInTheDocument();
    expect(within(accessibility).getByText(/handles Esc only when focus is inside it/)).toBeInTheDocument();
    expect(screen.getByText('Detail panel type')).toBeInTheDocument();
    expect(screen.getByText('Bottom panel type')).toBeInTheDocument();
    expect(demoRegistry.detailpanel).toBeUndefined();
  });

  it.each(['button', 'tooltip', 'alert', 'toast', 'snackbar', 'tabs', 'switch', 'checkbox', 'radio', 'select', 'autocomplete', 'textfield', 'menu', 'togglebutton', 'checkboxgroup', 'radiogroup'])(
    '%s page shows headed guidelines and accessibility notes',
    (id) => {
      renderPage(id);

      const guidelines = document.getElementById('guidelines') as HTMLElement;
      expect(within(guidelines).getByRole('heading', { name: 'When to use' })).toBeInTheDocument();
      expect(within(guidelines).getByRole('heading', { name: 'Behavior' })).toBeInTheDocument();

      const accessibility = document.getElementById('accessibility') as HTMLElement;
      expect(within(accessibility).getByRole('heading', { name: 'Known issues' })).toBeInTheDocument();
    },
    20000,
  );
});
