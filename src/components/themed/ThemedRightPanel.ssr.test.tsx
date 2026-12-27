// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createInflowWrapper } from '../../test/renderWithInflow';
import { ThemedRightPanel } from './ThemedRightPanel';

describe.each(['light', 'dark'] as const)('ThemedRightPanel on the server in %s mode', (mode) => {
  const Wrapper = createInflowWrapper({ mode });

  it.each([true, false])('renders resizable bottom panels with open=%s without a viewport', (open) => {
    for (const contained of [false, true]) {
      const markup = renderToString(
        <Wrapper>
          <ThemedRightPanel position="bottom" open={open} contained={contained} onClose={() => {}} />
        </Wrapper>,
      );
      expect(markup).toContain('data-inflow-root');
    }
  });
});
