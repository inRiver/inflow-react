import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../test/renderWithInflow';
import { CapitalizationPage } from './CapitalizationPage';

describe('CapitalizationPage', () => {
  it('lists the capitalization rule for each UI element', () => {
    renderWithInflow(<CapitalizationPage />);

    expect(screen.getByRole('heading', { name: 'Capitalization' })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Capitalization rules by UI element' });
    expect(within(table).getAllByRole('row')).toHaveLength(19);

    const buttons = within(table).getByRole('row', { name: /^Buttons/ });
    expect(buttons).toHaveTextContent('Title Case');
    expect(buttons).toHaveTextContent('Add User');

    const panels = within(table).getByRole('row', { name: /^Panel Titles/ });
    expect(panels).toHaveTextContent('Title Case');
    expect(panels).toHaveTextContent('Edit Product');

    ['Radio Labels', 'Toggle Button Labels', 'Select Options', 'Helper Text'].forEach((element) => {
      const row = within(table).getByRole('row', { name: new RegExp(`^${element}`) });
      expect(row).toHaveTextContent('Sentence case');
    });

    const tabs = within(table).getByRole('row', { name: /^Tabs/ });
    expect(tabs).toHaveTextContent('Sentence case');
    expect(tabs).toHaveTextContent('Activity log');

    const modals = within(table).getByRole('row', { name: /^Modals/ });
    expect(modals).toHaveTextContent('Sentence case');
    expect(modals).toHaveTextContent('Delete items?');
  });
});
