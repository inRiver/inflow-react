import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithInflow } from '../test/renderWithInflow';
import { MigrationV3ToV4Page } from './MigrationV3ToV4Page';

describe('MigrationV3ToV4Page', () => {
  it('renders the summary table, AI markdown link, checklist, and before/after component and theme recipes', () => {
    renderWithInflow(
      <MemoryRouter>
        <MigrationV3ToV4Page />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Migrating from Inflow 3.x to 4.0.0' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Raw Markdown for AI agents' })).toHaveAttribute(
      'href',
      expect.stringContaining('migration-v3-to-v4.md'),
    );
    expect(screen.getByRole('table', { name: 'Inflow 3 to 4 breaking changes summary' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('4.0.0 removes previously deprecated wrappers');
    expect(screen.getByText(/Upgrade guide from @inriver\/inflow-react 3\.16\.x to 4\.0\.0/)).toHaveTextContent(
      'react19-mui9.6',
    );

    expect(screen.getByRole('heading', { name: 'ThemedButton to MUI Button' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ThemedTextField to MUI TextField' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'createDefaultTheme and defaultTheme' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'ThemedChatPanel onSend to onSendMessage' })).toBeInTheDocument();

    expect(screen.getByText(/inflowVariant was a boolean styling override/)).toBeInTheDocument();
    expect(screen.getByText(/getInflowPalette\(mode\)/)).toBeInTheDocument();
    expect(screen.getByText(/invokes only onSendMessage/)).toBeInTheDocument();

    const codeBlocks = Array.from(document.querySelectorAll('pre code')).map((el) => el.textContent ?? '');
    expect(codeBlocks.some((c) => c.includes('<ThemedButton variant="contained" inflowVariant>'))).toBe(true);
    expect(codeBlocks.some((c) => c.includes("import { Button, type ButtonProps } from '@mui/material'"))).toBe(true);
    expect(codeBlocks.some((c) => c.includes('ThemedTextFieldProps'))).toBe(true);
    expect(codeBlocks.some((c) => c.includes("import { TextField, type TextFieldProps } from '@mui/material'"))).toBe(
      true,
    );
    expect(codeBlocks.some((c) => c.includes('createDefaultTheme'))).toBe(true);
    expect(codeBlocks.some((c) => c.includes('getInflowPalette'))).toBe(true);
    expect(codeBlocks.some((c) => c.includes('onSend={() => submitDraft()}'))).toBe(true);
    expect(codeBlocks.some((c) => c.includes('onSendMessage={(text) => submitMessage(text)}'))).toBe(true);
  });

  it('documents the datetime split, RSC boundaries, and TypeScript NodeNext checkpoint', () => {
    renderWithInflow(
      <MemoryRouter>
        <MigrationV3ToV4Page />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Date and time entry points' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /React Server Components/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /TypeScript NodeNext \/ Node16/ })).toBeInTheDocument();

    const codeBlocks = Array.from(document.querySelectorAll('pre code')).map((el) => el.textContent ?? '');
    expect(
      codeBlocks.some(
        (c) =>
          c.includes('InflowLocalizationProviderProps') &&
          c.includes("from '@inriver/inflow-react/datetime'") &&
          !c.includes('/datetime/client'),
      ),
    ).toBe(true);
    expect(codeBlocks.some((c) => c.includes("from '@inriver/inflow-react/datetime/client'"))).toBe(true);
    expect(codeBlocks.some((c) => c.includes("'use client';"))).toBe(true);
    expect(codeBlocks.some((c) => c.includes('inflowTokens.spacing.m'))).toBe(true);

    expect(screen.getByText(/pass request-specific options to formatters/)).toBeInTheDocument();
    expect(screen.getByText(/dual \.d\.ts and \.d\.cts declarations/)).toBeInTheDocument();
  });
});
