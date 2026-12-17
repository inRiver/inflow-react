import { describe, expect, it } from 'vitest';
import * as content from './componentGuidelines';
import type { GuidelineSection } from './GuidelineSections';

/**
 * Every component page lays out its guidelines the same way. These headings come first and in this order
 * wherever they apply. Component-specific reference sections (for example "Core rules") may sit between them.
 */
const STANDARD_ORDER = [
  'When to use',
  'When not to use',
  'Variants',
  'Where actions go',
  'Behavior',
  'Content',
  'Choosing between',
  "Do and don't",
  'Related',
  'Industry references',
];
const ACCESSIBILITY_ORDER = ['Current behavior', 'Known issues'];

const exportsEndingWith = (suffix: string) =>
  Object.entries(content).filter(([name]) => name.endsWith(suffix)) as Array<[string, GuidelineSection[]]>;

describe.each(exportsEndingWith('_GUIDELINES'))('%s', (_name, sections) => {
  const headings = sections.map((section) => section.heading);

  it('has When to use and When not to use', () => {
    expect(headings).toContain('When to use');
    expect(headings).toContain('When not to use');
  });

  it('keeps the standard headings in the standard order, without duplicates', () => {
    expect(new Set(headings).size).toBe(headings.length);
    const standard = headings.filter((heading) => STANDARD_ORDER.includes(heading));
    expect(standard).toEqual([...standard].sort((a, b) => STANDARD_ORDER.indexOf(a) - STANDARD_ORDER.indexOf(b)));
  });

  it('writes every rule as a sentence that ends with punctuation', () => {
    const rules = sections.flatMap((section) => section.rules ?? []);
    rules.forEach((rule) => expect(rule).toMatch(/[.?!)"]$/));
  });

  it('lists at least two https industry references', () => {
    const references = sections.find((section) => section.heading === 'Industry references');
    expect(references?.links?.length ?? 0).toBeGreaterThanOrEqual(2);
    references?.links?.forEach((link) => expect(link.href).toMatch(/^https:\/\//));
  });

  it('writes Do and don\'t as a two-column table', () => {
    const doDont = sections.find((section) => section.heading === "Do and don't");
    if (doDont) expect(doDont.table?.columns).toEqual(['Do', "Don't"]);
  });
});

describe.each(exportsEndingWith('_ACCESSIBILITY'))('%s', (_name, sections) => {
  it('uses Current behavior then Known issues', () => {
    expect(sections.map((section) => section.heading)).toEqual(ACCESSIBILITY_ORDER);
  });
});
