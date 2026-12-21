import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../../test/renderWithInflow';
import { PageHeaderDemo } from './PageHeaderDemo';

describe('PageHeaderDemo', () => {
  it('renders the title-only and breadcrumb page headers', () => {
    renderWithInflow(<PageHeaderDemo />);

    expect(screen.getByText('Title only')).toBeInTheDocument();
    expect(screen.getByText('With breadcrumbs')).toBeInTheDocument();

    expect(screen.getAllByRole('heading', { name: 'Winter collection' })).toHaveLength(2);

    const breadcrumbScenario = screen.getByText('With breadcrumbs').parentElement as HTMLElement;
    expect(within(breadcrumbScenario).getByRole('link', { name: 'Catalog' })).toBeInTheDocument();
    expect(
      within(breadcrumbScenario).getByRole('link', { name: 'Collections' }),
    ).toBeInTheDocument();
  });


  it('reports header actions and the back button through the activity line', () => {
    renderWithInflow(<PageHeaderDemo />);

    expect(screen.getByText('No action selected.')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Save Changes' })[0]);
    expect(screen.getByText('Save Changes selected.')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0]);
    expect(screen.getByText('Cancel selected.')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /back/i })[0]);
    expect(screen.getByText('Back selected.')).toBeInTheDocument();
  });

  it('playground toggles remove the back button, actions, and add an eyebrow', () => {
    renderWithInflow(<PageHeaderDemo />);

    expect(screen.getAllByRole('button', { name: 'Save Changes' })).toHaveLength(2);
    expect(screen.queryByText('Product information')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Show back button' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show actions' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show eyebrow (title only)' }));

    expect(screen.queryByRole('button', { name: 'Save Changes' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /back/i })).not.toBeInTheDocument();
    expect(screen.getByText('Product information')).toBeInTheDocument();
  });

  it('puts the filled primary furthest right, with the outlined action to its left', () => {
    renderWithInflow(<PageHeaderDemo />);

    const cancel = screen.getAllByRole('button', { name: 'Cancel' })[0];
    const save = screen.getAllByRole('button', { name: 'Save Changes' })[0];
    expect(cancel.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(save).toHaveClass('MuiButton-contained');
    expect(cancel).toHaveClass('MuiButton-outlined');
  });

  it('shows underlined breadcrumb links for the pages above and a page icon in place of a back arrow', () => {
    renderWithInflow(<PageHeaderDemo />);

    const trail = screen.getByRole('navigation', { name: 'breadcrumb' });
    const links = within(trail).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Catalog', 'Collections']);
    links.forEach((link) => expect(link).toHaveClass('MuiLink-underlineAlways'));
    expect(screen.getAllByRole('button', { name: 'Back' })).toHaveLength(1);
    expect(screen.getByTestId('CollectionsBookmarkOutlinedIcon')).toBeInTheDocument();
  });
});
