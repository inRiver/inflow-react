import type { GuidelineSection } from './GuidelineSections';

/*
 * Guideline content for the component pages. Every component uses the same headings, in this order,
 * where they apply: When to use, When not to use, Where actions go (surfaces that host actions),
 * Content, Related. Component-specific reference tables follow.
 */

const CAPITALIZATION_RULE =
  'Button labels follow the Capitalization page (Title Case, for example "Save Changes"). Panel titles use Title Case ("Edit Product"). Dialog titles use sentence case ("Delete items?").';

/** Action rules repeated on every surface that hosts actions. */
const SHARED_ACTION_RULES = [
  'Order actions by priority from the right edge: the filled primary is furthest right, the outlined action sits next to it, and so on.',
  'Use one filled primary per surface.',
  'Disable the primary while mandatory fields are empty, and enable it once they are filled.',
];

export const PAGE_HEADER_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'At the top of every page or view, to give it a single h1 title and its page-level actions.',
      'Add breadcrumbs when the page sits inside a hierarchy. They list every page above the current one, so users can go back to any of them.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For section titles inside a page. Use a heading or ThemedDetailPanelSection instead.',
      'Inside a dialog or panel. They have their own title row.',
      'For global navigation between areas of the product. Use ThemedAppNav.',
    ],
  },
  {
    heading: 'Where actions go',
    rules: [
      'Page-level actions sit at the top right of the page header, in line with the title.',
      ...SHARED_ACTION_RULES,
      'Inside the page body, use outlined primary buttons. The filled primary belongs to the page header.',
      'Buttons perform actions on the current page. Links navigate. Do not swap one for the other.',
    ],
  },
  {
    heading: 'Breadcrumbs',
    rules: [
      'Show every page above the current page, in order. The current page is the title, so it is not repeated in the trail.',
      'Each breadcrumb is an underlined link that takes users back to that page.',
      'Breadcrumbs replace a back action. Do not show a back arrow on a page that has breadcrumbs.',
      'Keep the circle before the title, but fill it with an icon that relates to the page, for example a collection icon on the Winter collection page.',
      'Use the back arrow only on a page without breadcrumbs that users reach from a parent view.',
    ],
  },
  {
    heading: 'Content',
    rules: [CAPITALIZATION_RULE, 'Keep the title short and name the page, not the task.'],
  },
  {
    heading: 'Related',
    rules: [
      'Breadcrumbs: show the page location inside the header and replace a back action.',
      'ThemedAppNav: navigation between product areas, outside the page header.',
      'Dialog and panels: place their own actions in their own footers, not in the page header.',
    ],
  },
];

export const DIALOG_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'When the user must respond before continuing, or confirm a decision.',
      'For a short, focused task that can be completed in one context.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For non-critical messages. Use a Toast or Snackbar, or an inline Alert.',
      'For longer forms or detail that benefit from keeping the page visible. Use a right panel.',
      'For tasks that need a whole page of their own.',
      'To open another dialog from a dialog.',
    ],
  },
  {
    heading: 'Where actions go',
    rules: [
      'Dialog actions are right-aligned in the footer, below the content.',
      'Cancel is always present. It is the outlined action to the left of the primary.',
      ...SHARED_ACTION_RULES,
    ],
  },
  {
    heading: 'Content',
    rules: [
      CAPITALIZATION_RULE,
      'Name the action in the primary button ("Delete Items"), not "OK" or "Yes".',
      'For destructive actions, say what will be lost in the dialog body.',
    ],
  },
  {
    heading: 'Related',
    rules: [
      'Right panel: longer tasks that keep the page in view.',
      'Toast and Snackbar: low-priority confirmation that does not block.',
      'Alert: a persistent message inside the page.',
    ],
  },
];

const KNOWN_ISSUES = 'Known issues';

export const PAGE_HEADER_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'The title renders as an h1 by default. Use titleComponent to change the level when the page already has an h1.',
      'The back button is an icon button with the accessible name "Back".',
      'Actions are rendered in the order passed, so the DOM and visual order match.',
      'Breadcrumbs render as a navigation landmark named "breadcrumb", and each ancestor is a link.',
    ],
  },
  {
    heading: KNOWN_ISSUES,
    rules: [
      'The primary-rightmost order is a convention. The component does not sort or validate the actions you pass.',
    ],
  },
];

export const DIALOG_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'Built on the MUI Dialog, which provides dialog semantics, traps focus while open and returns focus to the trigger on close.',
      'Esc and a backdrop click call onClose with the reason, so the host decides whether to close.',
      'The title is the dialog label. Always provide one.',
    ],
  },
  {
    heading: KNOWN_ISSUES,
    rules: [
      'ThemedDialog labels its close icon button "close" in lowercase. The panels use "Close detail panel" and "Close chat panel".',
    ],
  },
];
