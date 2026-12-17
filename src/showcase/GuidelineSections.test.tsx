import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../test/renderWithInflow';
import { GuidelineSections } from './GuidelineSections';

describe('GuidelineSections', () => {
  it('renders headed rule lists and reference tables', () => {
    renderWithInflow(
      <GuidelineSections
        sections={[
          { heading: 'When to use', intro: 'Use it for focused tasks.', rules: ['Dismiss with the X.', 'Always show Cancel.'] },
          { heading: 'Widths', table: { columns: ['Panel', 'Width'], rows: [['Assistant', '400px']] } },
        ]}
      />,
    );

    expect(screen.getByRole('heading', { name: 'When to use' })).toBeInTheDocument();
    expect(screen.getByText('Use it for focused tasks.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const table = screen.getByRole('table', { name: 'Widths' });
    expect(within(table).getByRole('cell', { name: '400px' })).toBeInTheDocument();
  });
});
