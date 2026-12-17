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

const PANEL_ACTION_RULES = [
  'The close X sits at the top right, in line with the title.',
  'Actions sit at the bottom right in a pinned footer.',
  'Cancel is always required. It is the outlined action to the left of the primary.',
  ...SHARED_ACTION_RULES,
  CAPITALIZATION_RULE,
];

export const RIGHT_PANEL_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'Panel types',
    intro: 'A right panel is one shell, ThemedRightPanel, that hosts different content. Every type follows the same action and dismissal rules.',
    table: {
      columns: ['Type', 'Component', 'Use for'],
      rows: [
        ['Detail panel', 'ThemedDetailPanel inside ThemedRightPanel', 'Editing or creating a record: title row, scrollable sections and a pinned footer.'],
        ['Assistant', 'ThemedChatPanel inside ThemedRightPanel', 'Assistant conversations.'],
      ],
    },
  },
  {
    heading: 'When to use',
    rules: [
      'For assistants, query editors and creation forms that users work on alongside the page.',
      'Use a push panel when the page should stay visible and interactive.',
      'Use an overlay panel when the task needs focus and the page should be blocked.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For a short confirmation or a decision that must block the page. Use a Dialog.',
      'For tasks that need a whole page of their own.',
      'To open a second panel next to the first. Only one panel can be open at a time.',
    ],
  },
  {
    heading: 'Where actions go',
    rules: PANEL_ACTION_RULES,
  },
  {
    heading: 'Core rules',
    intro: 'These rules apply to every panel without exception.',
    table: {
      columns: ['Property', 'Rule'],
      rows: [
        ['Dismiss', 'X button top right, in line with the title, and a Cancel button in the footer.'],
        ['Left edge', 'A 1px border separates the panel from the content behind it.'],
        [
          'Layout',
          'Push panels sit below the global header. Content shifts left and there is no backdrop. Overlay panels cover the global header and the full viewport with a 50% black backdrop, and nothing is pushed.',
        ],
        [
          'Background scroll',
          'Push panels: the background stays interactive, so users can scroll and interact with the shifted content. Overlay panels: background scroll is locked while the panel is open.',
        ],
        [
          'Persistence',
          'The assistant panel stays open until the user closes it. Conversation history does not persist between sessions. This is how the system works today and may change later.',
        ],
        [
          'Unsaved state',
          'Dismissing a panel with unsaved content shows a confirmation. Title: "Discard changes?" Body: "Your progress will be lost." Actions: Discard (secondary) and Keep Editing (primary).',
        ],
        [
          'One panel at a time',
          'Only one panel can be open at a time. Opening a second while unsaved content exists shows "Discard changes?", then replaces the current panel.',
        ],
        [
          'Panel widths',
          'Assistants: 400px by default. Query editor: 520px. Creation panels (signal, project): 520px. An assistant invoked inside a creation panel inherits 520px.',
        ],
        [
          'Secondary views',
          'A CTA inside a panel can open a secondary view in place of the original, at the same width, with a back arrow in the header to return.',
        ],
      ],
    },
  },
  {
    heading: 'Panel widths',
    table: {
      columns: ['Preset', 'Width'],
      rows: [
        ['Narrow', '320px'],
        ['Medium', '400px'],
        ['Wide', '520px'],
      ],
    },
  },
  {
    heading: 'Secondary views',
    rules: [
      'A CTA inside the panel can open a secondary view in place of the original, at the same width.',
      'Show a back arrow in the header with onBack. The X stays at the top right.',
    ],
  },
  {
    heading: 'Panel scenarios',
    intro:
      'Panels are either push panels (no backdrop, content shifts left) or overlay panels (backdrop, covers the global header, no push).',
    table: {
      columns: ['Panel', 'Type', 'Trigger', 'Width', 'Behavior'],
      rows: [
        [
          'Query editor',
          'Push',
          'Global header search bar',
          '520px',
          'Pushes content left, no backdrop. Drag handle to resize. Closes on navigation.',
        ],
        [
          'Assistant',
          'Push',
          'Global header icon',
          '400px',
          'Pushes content left, no backdrop. Drag handle and width presets.',
        ],
        [
          'Content onboarding assistant',
          'Push',
          'Upload action when unstructured data is detected',
          '400px',
          'Pushes content left, no backdrop. If the user selects Export data, a table view appears to the left of the panel.',
        ],
        [
          'Expression assistant',
          'Push',
          'Expression field action',
          '400px',
          'Pushes content left, no backdrop. Drag handle and width presets.',
        ],
        [
          'Enrich assistant',
          'Push',
          'Enrich action',
          '400px',
          'Pushes content left, no backdrop. Drag handle and width presets.',
        ],
        [
          'Create signal',
          'Overlay',
          'Page header CTA',
          '520px',
          'Covers the global header, backdrop. Assistant and form inside the panel. On save, the signal appears in the table and the panel closes.',
        ],
        [
          'Create project',
          'Overlay',
          'Page header CTA',
          '520px',
          'Covers the global header, backdrop. On save: "[Project name] created. Open it now?" Confirm navigates to the project page. Dismiss stays on the current page.',
        ],
        [
          'Create project from signal',
          'Overlay',
          'Table row CTA',
          '520px',
          'Covers the global header, backdrop. On save: "[Project name] created. Open it now?" Confirm navigates. Dismiss stays. The signal becomes read-only once the project is linked.',
        ],
        [
          'Query assistant',
          'Nested in an overlay',
          'Inside the signal creation panel',
          '520px (inherited)',
          'Nested inside the signal creation panel and inherits 520px. Back arrow in the header to return. On Apply, closes back to the signal panel.',
        ],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Chat Panel: the assistant content placed inside the right panel.',
      'Dialog: short decisions that block the page.',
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

export const RIGHT_PANEL_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'The panel is a "complementary" landmark labelled by its aria-label.',
      'Focus moves to the panel when it opens.',
      'Esc closes the panel, or opens the discard dialog when there are unsaved changes.',
      'The resize handle is a keyboard separator that exposes its value and responds to Arrow, Home and End keys.',
      'Overlay mode hides the backdrop from assistive technology and locks page scroll.',
      'The detail panel title is a heading and its close button is named "Close detail panel". The back arrow, when onBack is set, is named "Back" and sits before the title.',
      'Actions are real buttons in DOM order: Cancel, then the primary action. They sit in the footer. A disabled primary action is removed from the tab order, so tell people which fields are required.',
    ],
  },
  {
    heading: KNOWN_ISSUES,
    rules: [
      'Overlay mode does not trap focus and is not announced as a dialog, so Tab can reach the page behind it.',
      'Focus is not returned to the control that opened the panel when it closes.',
      'Esc is handled on the whole document, so it also closes a push panel while focus is in the page content.',
      'The detail panel title is an h6, which can skip heading levels on pages that use an h1.',
      'The Cancel-always rule is a convention. The actions slot accepts any content.',
    ],
  },
];
