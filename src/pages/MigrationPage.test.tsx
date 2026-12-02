import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../test/renderWithInflow';
import { MigrationPage } from './MigrationPage';

describe('MigrationPage', () => {
  it('renders the migration hub with links to the v3-to-v4 guide, raw Markdown, and supporting docs', () => {
    renderWithInflow(
      <MemoryRouter>
        <MigrationPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Migration' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Inflow 3.x to 4.0.0' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open 3.x to 4.0.0 guide' })).toHaveAttribute('href', '/migration/v3-to-v4');
    expect(screen.getByRole('link', { name: 'Raw Markdown for AI agents' })).toHaveAttribute(
      'href',
      expect.stringContaining('migration-v3-to-v4.md'),
    );
    expect(screen.getByRole('link', { name: 'Changelog' })).toHaveAttribute('href', '/changelog');
    expect(screen.getByRole('link', { name: 'llms.txt index' })).toHaveAttribute('href', '/llms');
    expect(screen.getByRole('link', { name: /CLI docs/ })).toHaveAttribute('href', '/cli');
  });
});
