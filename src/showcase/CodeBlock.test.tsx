import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Prism from 'prismjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithInflow } from '../test/renderWithInflow';
import { CodeBlock } from './CodeBlock';

describe('CodeBlock', () => {
  const originalClipboard = navigator.clipboard;

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
    });
  });

  it('highlights only each block individually without document-wide Prism passes', () => {
    const highlightSpy = vi.spyOn(Prism, 'highlight');
    const highlightAllSpy = vi.spyOn(Prism, 'highlightAll');
    const highlightAllUnderSpy = vi.spyOn(Prism, 'highlightAllUnder');
    const highlightElementSpy = vi.spyOn(Prism, 'highlightElement');

    function MultiBlockHarness({ firstCode }: { firstCode: string }) {
      return (
        <>
          <pre data-testid="unrelated-pre">
            <code data-testid="unrelated-code" className="language-tsx">
              const untouched = 1;
            </code>
          </pre>
          <CodeBlock code={firstCode} language="tsx" />
          <CodeBlock code="const two = 2;" language="tsx" />
          <CodeBlock code="const three = 3;" language="ts" />
          <CodeBlock code="const four = <span />;" language="jsx" />
          <CodeBlock code="const five = 5;" language="js" />
        </>
      );
    }

    const { container, rerender } = renderWithInflow(<MultiBlockHarness firstCode="const one = 1;" />);

    expect(highlightSpy).toHaveBeenCalledTimes(5);
    expect(highlightAllSpy).not.toHaveBeenCalled();
    expect(highlightAllUnderSpy).not.toHaveBeenCalled();
    expect(highlightElementSpy).not.toHaveBeenCalled();

    const pres = Array.from(container.querySelectorAll('.code-block pre'));
    const siblingHtmlBefore = pres.slice(1).map((pre) => pre.innerHTML);
    const unrelatedPre = screen.getByTestId('unrelated-pre');
    const unrelatedCode = screen.getByTestId('unrelated-code');
    expect(unrelatedPre).not.toHaveAttribute('tabindex');
    expect(unrelatedCode.querySelector('.token')).toBeNull();

    rerender(<MultiBlockHarness firstCode="const updated = 99;" />);

    expect(highlightSpy).toHaveBeenCalledTimes(6);
    expect(highlightAllSpy).not.toHaveBeenCalled();
    expect(pres[0].textContent).toBe('const updated = 99;');
    expect(pres[0].textContent).not.toContain('one');
    expect(pres.slice(1).map((pre) => pre.innerHTML)).toEqual(siblingHtmlBefore);
    expect(unrelatedCode.querySelector('.token')).toBeNull();
  });

  it('updates tokens cleanly when code or language changes and clears old tokens', () => {
    const { container, rerender } = renderWithInflow(
      <CodeBlock code="const count = 42;" language="tsx" />,
    );

    const pre = container.querySelector('pre')!;
    expect(pre).toHaveClass('language-tsx');
    expect(pre).toHaveAttribute('tabindex', '0');
    expect(pre.querySelector('code')).toHaveClass('language-tsx');
    expect(pre.querySelectorAll('.token').length).toBeGreaterThan(0);

    rerender(<CodeBlock code=".box { color: red; }" language="css" />);

    const updatedPre = container.querySelector('pre')!;
    expect(updatedPre).toHaveClass('language-css');
    expect(updatedPre).not.toHaveClass('language-tsx');
    expect(updatedPre.querySelector('code')).toHaveClass('language-css');
    expect(updatedPre.textContent).toBe('.box { color: red; }');
    expect(updatedPre.textContent).not.toContain('const count');
    expect(updatedPre.querySelectorAll('.token').length).toBeGreaterThan(0);
  });

  it('toggles cleanly between highlighted and plain modes', () => {
    const { container, rerender } = renderWithInflow(
      <CodeBlock code="const toggle = true;" language="tsx" />,
    );

    expect(container.querySelector('pre')).toHaveAttribute('tabindex', '0');
    expect(container.querySelector('pre')).toHaveClass('language-tsx');
    expect(container.querySelector('code')).toHaveClass('language-tsx');
    expect(container.querySelectorAll('.token').length).toBeGreaterThan(0);

    rerender(<CodeBlock code="const toggle = true;" language="tsx" plain />);

    const plainPre = container.querySelector('pre')!;
    const plainCode = container.querySelector('code')!;
    expect(plainPre).not.toHaveAttribute('tabindex');
    expect(plainPre.className).not.toContain('language-');
    expect(plainCode.className).not.toContain('language-');
    expect(plainCode.querySelectorAll('.token')).toHaveLength(0);
    expect(plainCode.textContent).toBe('const toggle = true;');

    rerender(<CodeBlock code="const toggle = false;" language="tsx" plain={false} />);

    const restoredPre = container.querySelector('pre')!;
    expect(restoredPre).toHaveAttribute('tabindex', '0');
    expect(restoredPre).toHaveClass('language-tsx');
    expect(restoredPre.querySelector('code')).toHaveClass('language-tsx');
    expect(restoredPre.querySelectorAll('.token').length).toBeGreaterThan(0);
    expect(restoredPre.textContent).toBe('const toggle = false;');
  });

  it.each(['sh', 'text', 'unknown-lang', 'extend', 'toString', 'constructor'])(
    'renders non-grammar or prototype language %s as safe plain text without Prism.highlight',
    (language) => {
      const highlightSpy = vi.spyOn(Prism, 'highlight');
      const snippet = 'npm install @inriver/inflow-react@4.0.0';

      const { container } = renderWithInflow(<CodeBlock code={snippet} language={language} />);

      expect(highlightSpy).not.toHaveBeenCalled();
      const codeEl = container.querySelector('code')!;
      expect(codeEl.textContent).toBe(snippet);
      expect(codeEl.querySelectorAll('.token')).toHaveLength(0);
      expect(container.querySelector('pre')).toHaveAttribute('tabindex', '0');
    },
  );

  it('handles empty code without invoking Prism.highlight', () => {
    const highlightSpy = vi.spyOn(Prism, 'highlight');

    const { container } = renderWithInflow(<CodeBlock code="" language="tsx" />);

    expect(highlightSpy).not.toHaveBeenCalled();
    expect(container.querySelector('code')?.textContent).toBe('');
  });

  it('escapes literal markup characters safely in both highlighted and fallback modes', () => {
    const snippet = 'const check = a < b && c > d;\nconst raw = "<img src=x onerror=alert(1)>";';

    const { container, rerender } = renderWithInflow(<CodeBlock code={snippet} language="tsx" />);

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('code')?.textContent).toBe(snippet);
    expect(container.querySelectorAll('.token').length).toBeGreaterThan(0);

    rerender(<CodeBlock code={snippet} language="sh" />);

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('code')?.textContent).toBe(snippet);
  });

  it('copies the latest raw code prop to the clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const { rerender } = renderWithInflow(<CodeBlock code="const first = 1;" language="tsx" />);
    rerender(<CodeBlock code="const second = a < b && c;" language="tsx" />);

    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('const second = a < b && c;'));
  });

  it('keeps Prism.manual enabled so scheduled startup hooks do not run highlightAll', async () => {
    expect(Prism.manual).toBe(true);
    const highlightAllSpy = vi.spyOn(Prism, 'highlightAll');

    render(<CodeBlock code="const a = 1;" language="tsx" />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    expect(highlightAllSpy).not.toHaveBeenCalled();
  });

  it('normalizes mixed-case language names before highlighting', () => {
    const { container } = renderWithInflow(<CodeBlock code="const mixed = <div />;" language="TSX" />);

    const pre = container.querySelector('pre')!;
    const codeEl = container.querySelector('code')!;
    expect(pre).toHaveClass('language-tsx');
    expect(codeEl).toHaveClass('language-tsx');
    expect(codeEl.querySelectorAll('.token').length).toBeGreaterThan(0);
  });

  it('scales linearly under React StrictMode without document-wide Prism passes', () => {
    const highlightSpy = vi.spyOn(Prism, 'highlight');
    const highlightAllSpy = vi.spyOn(Prism, 'highlightAll');
    const highlightAllUnderSpy = vi.spyOn(Prism, 'highlightAllUnder');
    const highlightElementSpy = vi.spyOn(Prism, 'highlightElement');

    function StrictHarness({ firstCode }: { firstCode: string }) {
      return (
        <StrictMode>
          <CodeBlock code={firstCode} language="tsx" />
          <CodeBlock code="const two = 2;" language="tsx" />
          <CodeBlock code="const three = 3;" language="ts" />
          <CodeBlock code="const four = 4;" language="jsx" />
          <CodeBlock code="const five = 5;" language="js" />
        </StrictMode>
      );
    }

    const { container, rerender } = renderWithInflow(<StrictHarness firstCode="const one = 1;" />);

    // React StrictMode double-invokes useMemo in dev: 5 blocks = 10 pure highlight calls, 0 document-wide scans.
    expect(highlightSpy).toHaveBeenCalledTimes(10);
    expect(highlightAllSpy).not.toHaveBeenCalled();
    expect(highlightAllUnderSpy).not.toHaveBeenCalled();
    expect(highlightElementSpy).not.toHaveBeenCalled();

    const siblingHtmlBefore = Array.from(container.querySelectorAll('.code-block pre'))
      .slice(1)
      .map((pre) => pre.innerHTML);

    rerender(<StrictHarness firstCode="const updated = 2;" />);

    expect(highlightSpy).toHaveBeenCalledTimes(12);
    expect(highlightAllSpy).not.toHaveBeenCalled();
    expect(
      Array.from(container.querySelectorAll('.code-block pre'))
        .slice(1)
        .map((pre) => pre.innerHTML),
    ).toEqual(siblingHtmlBefore);
  });
});
