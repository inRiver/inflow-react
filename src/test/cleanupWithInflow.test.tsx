import createCache from '@emotion/cache';
import { Box, Button } from '@mui/material';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InflowProvider } from '../providers/InflowProvider';
import { cleanupWithInflow } from './cleanupWithInflow';
import { getInflowCssVar, renderWithInflow } from './renderWithInflow';

const headEmotionTags = (key: string) =>
  Array.from(document.head.querySelectorAll(`style[data-emotion="${key}"][data-s]`));

describe('cleanupWithInflow', () => {
  it('removes disposable per-render Emotion styles across repeated renders while fresh providers keep working', () => {
    expect(headEmotionTags('inflow')).toHaveLength(0);

    for (let i = 0; i < 4; i += 1) {
      const { container, getByRole } = renderWithInflow(<Button variant="contained">Save</Button>);

      expect(headEmotionTags('inflow').length).toBeGreaterThan(0);
      expect(getComputedStyle(getByRole('button')).borderRadius).not.toBe('4px');
      expect(getInflowCssVar(container, '--infl-primary-color')).not.toBe('');

      cleanupWithInflow();

      expect(container.innerHTML).toBe('');
      expect(headEmotionTags('inflow')).toHaveLength(0);
    }
  });

  it('removes nested and custom cacheKey styles owned by InflowProvider mounts', () => {
    renderWithInflow(
      <InflowProvider mode="dark" cacheKey="embedded-dark">
        <InflowProvider cacheKey="recipe">
          <Button variant="contained">Nested</Button>
        </InflowProvider>
      </InflowProvider>,
      { providerProps: { cacheKey: 'host-light' } },
    );

    expect(headEmotionTags('host-light').length).toBeGreaterThan(0);
    expect(headEmotionTags('embedded-dark').length).toBeGreaterThan(0);
    expect(headEmotionTags('recipe').length).toBeGreaterThan(0);

    cleanupWithInflow();

    expect(headEmotionTags('host-light')).toHaveLength(0);
    expect(headEmotionTags('embedded-dark')).toHaveLength(0);
    expect(headEmotionTags('recipe')).toHaveLength(0);
  });

  it('preserves a caller-owned shared Emotion cache named inflow across cleanup and reuse', () => {
    const sharedCache = createCache({ key: 'inflow' });

    try {
      const first = renderWithInflow(
        <Button variant="contained">Shared First</Button>,
        { providerProps: { emotionCache: sharedCache } },
      );

      const sharedTagsCount = headEmotionTags('inflow').length;
      expect(sharedTagsCount).toBeGreaterThan(0);
      expect(getComputedStyle(first.getByRole('button')).borderRadius).not.toBe('4px');

      cleanupWithInflow();

      expect(headEmotionTags('inflow')).toHaveLength(sharedTagsCount);

      const second = renderWithInflow(
        <Button variant="contained">Shared Second</Button>,
        { providerProps: { emotionCache: sharedCache } },
      );

      expect(getComputedStyle(second.getByRole('button')).borderRadius).not.toBe('4px');
    } finally {
      sharedCache.sheet.flush();
    }
  });

  it('preserves Emotion singleton css cache styles so bare MUI renders retain computed styles after cleanup', () => {
    const first = render(
      <Box data-testid="bare-box" sx={{ backgroundColor: 'rgb(12, 34, 56)', borderRadius: '6px' }}>
        First
      </Box>,
    );
    expect(getComputedStyle(first.getByTestId('bare-box')).backgroundColor).toBe('rgb(12, 34, 56)');
    expect(headEmotionTags('css').length).toBeGreaterThan(0);

    cleanupWithInflow();

    expect(headEmotionTags('css').length).toBeGreaterThan(0);

    const second = render(
      <Box data-testid="bare-box-2" sx={{ backgroundColor: 'rgb(12, 34, 56)', borderRadius: '6px' }}>
        Second
      </Box>,
    );
    expect(getComputedStyle(second.getByTestId('bare-box-2')).backgroundColor).toBe('rgb(12, 34, 56)');
    expect(getComputedStyle(second.getByTestId('bare-box-2')).borderRadius).toBe('6px');
  });

  it('leaves unrelated styles, hydration tags, and unknown cache keys untouched', () => {
    const customStyle = document.createElement('style');
    customStyle.id = 'unrelated-test-style';
    customStyle.textContent = '.unrelated { color: red; }';
    document.head.appendChild(customStyle);

    const hydrationStyle = document.createElement('style');
    hydrationStyle.setAttribute('data-emotion', 'inflow abc123');
    hydrationStyle.textContent = '.hydration { color: blue; }';
    document.head.appendChild(hydrationStyle);

    const sharedStyle = document.createElement('style');
    sharedStyle.setAttribute('data-emotion', 'shared-app');
    sharedStyle.setAttribute('data-s', '');
    sharedStyle.textContent = '.shared { color: green; }';
    document.head.appendChild(sharedStyle);

    try {
      renderWithInflow(<Button>Test</Button>);
      expect(headEmotionTags('inflow').length).toBeGreaterThan(0);

      cleanupWithInflow();

      expect(headEmotionTags('inflow')).toHaveLength(0);
      expect(document.getElementById('unrelated-test-style')).toBe(customStyle);
      expect(document.head.contains(hydrationStyle)).toBe(true);
      expect(document.head.contains(sharedStyle)).toBe(true);
    } finally {
      customStyle.remove();
      hydrationStyle.remove();
      sharedStyle.remove();
    }
  });

  it('preserves data-s-marked hydration tags shared between a caller-owned cache and a disposable provider', () => {
    const markedHydration = document.createElement('style');
    markedHydration.setAttribute('data-emotion', 'inflow hydrated-shared');
    markedHydration.setAttribute('data-s', '');
    markedHydration.textContent = '.css-hydrated-shared { color: rgb(7, 8, 9); }';
    document.head.appendChild(markedHydration);

    const callerCache = createCache({ key: 'inflow' });

    try {
      expect(callerCache.sheet.tags).toContain(markedHydration);

      renderWithInflow(<Button variant="contained">Disposable</Button>);
      expect(headEmotionTags('inflow').length).toBeGreaterThan(0);

      cleanupWithInflow();

      expect(document.head.contains(markedHydration)).toBe(true);
      expect(callerCache.sheet.tags).toContain(markedHydration);
      expect(headEmotionTags('inflow')).toHaveLength(0);

      renderWithInflow(<Button variant="contained">Caller Reuse</Button>, {
        providerProps: { emotionCache: callerCache },
      });
      expect(document.head.contains(markedHydration)).toBe(true);
    } finally {
      callerCache.sheet.flush();
      markedHydration.remove();
    }
  });

  it('tracks rerendered default InflowProvider instances without leaking newly inserted tags', () => {
    const { rerender } = renderWithInflow(<Button variant="contained">Light</Button>, {
      providerProps: { mode: 'light' },
    });
    expect(headEmotionTags('inflow').length).toBeGreaterThan(0);

    rerender(<Button variant="contained">Dark</Button>);
    expect(headEmotionTags('inflow').length).toBeGreaterThan(0);

    cleanupWithInflow();
    expect(headEmotionTags('inflow')).toHaveLength(0);
  });
});
