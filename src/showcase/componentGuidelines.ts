import type { GuidelineLink, GuidelineSection } from './GuidelineSections';

export * from './componentGuidelines.batch1';

/*
 * Guideline content for the component pages. Every component uses the same headings, in this order,
 * where they apply: When to use, When not to use, Where actions go (surfaces that host actions),
 * Content, Related. Component-specific reference tables follow.
 */

const link = (label: string, href: string): GuidelineLink => ({ label, href });

const NOT_READ =
  'Material Design 3, Adobe Spectrum and Shopify Polaris could not be read, so these rules are checked against the systems below.';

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
      'Dialog and panels: place their own actions in the dialog footer, the right panel footer or the bottom panel header, not in the page header.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Atlassian ends the trail with the current page as a link, while GOV.UK and Carbon leave it out. Inflow leaves it out and shows it as the title. GOV.UK says never to use a back link together with breadcrumbs. No system sets the order of page header actions, so the primary-rightmost order and the single h1 are Inflow rules.`,
    links: [
      link('GOV.UK: Breadcrumbs', 'https://design-system.service.gov.uk/components/breadcrumbs/'),
      link('GOV.UK: Back link', 'https://design-system.service.gov.uk/components/back-link/'),
      link('Carbon: Breadcrumb usage', 'https://carbondesignsystem.com/components/breadcrumb/usage/'),
      link('Atlassian: Breadcrumbs usage', 'https://atlassian.design/components/breadcrumbs/usage'),
      link('Atlassian: Page header usage', 'https://atlassian.design/components/page-header/usage'),
      link('Primer: Page header guidelines', 'https://primer.style/components/page-header/guidelines'),
      link('WAI-ARIA Authoring Practices: Breadcrumb', 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/'),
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
      'To open another dialog from a dialog. Avoid it. Atlassian forbids it and Primer allows two at most when focus is managed.',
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
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Carbon, Atlassian and Primer write titles and buttons in sentence case. Inflow uses Title Case for buttons and sentence case for dialog titles. Primer says a backdrop click should not close a dialog with unsaved form changes.`,
    links: [
      link('Carbon: Modal usage', 'https://carbondesignsystem.com/components/modal/usage/'),
      link('Atlassian: Modal dialog usage', 'https://atlassian.design/components/modal-dialog/usage'),
      link('Primer: Dialog guidelines', 'https://primer.style/components/dialog/guidelines'),
      link('WAI-ARIA Authoring Practices: Dialog (modal)', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'),
    ],
  },
];

const PANEL_ACTION_RULES = [
  'Right panel: the close X sits at the top right, in line with the title. Actions sit at the bottom right in a pinned footer. Cancel is always required.',
  'Right panel: order actions by priority from the right edge. The filled primary is furthest right and Cancel, the outlined action, sits to its left. Use one filled primary per surface.',
  'Bottom panel: the actions sit at the top right of the header, before the X, as small outlined primary buttons. There is no footer and no filled primary.',
  'Bottom panel: there is no Cancel, because the X dismisses the panel.',
  'Disable the primary while mandatory fields are empty, and enable it once they are filled.',
  CAPITALIZATION_RULE,
];

export const RIGHT_PANEL_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'Panel types',
    intro:
      'There are two different panels. The right panel opens beside the page and is for forms and assistants. The bottom panel comes up over the page and is for content that is too wide for the right panel. Do not use one in place of the other.',
    table: {
      columns: ['Type', 'Opens from', 'Use for', 'Built with'],
      rows: [
        ['Right panel: detail panel', 'Right edge', 'Editing or creating a record: title row, scrollable sections and a pinned footer.', 'ThemedDetailPanel inside ThemedRightPanel'],
        ['Right panel: assistant', 'Right edge', 'Assistant conversations.', 'ThemedChatPanel inside ThemedRightPanel'],
        ['Bottom panel', 'Bottom edge', 'Wide content such as a table with many columns.', 'Compact ThemedDetailPanel inside ThemedRightPanel with position="bottom"'],
      ],
    },
  },
  {
    heading: 'When to use',
    rules: [
      'Right panel: for assistants, query editors and creation forms that users work on alongside the page.',
      'Right panel, push: when the page should stay visible and interactive.',
      'Right panel, overlay: when the task needs focus and the page should be blocked.',
      'Bottom panel: when the content is too wide for the right panel, such as a table with many columns, and the page should stay visible behind it.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'Either panel: for a short confirmation or a decision that must block the page. Use a Dialog.',
      'Either panel: for tasks that need a whole page of their own.',
      'Either panel: to open a second panel next to the first. Only one panel can be open at a time.',
      'Bottom panel: when the content fits in the right panel, or for a form. Use the right panel.',
      'Right panel: for wide tables. Use the bottom panel.',
    ],
  },
  {
    heading: 'Where actions go',
    rules: PANEL_ACTION_RULES,
  },
  {
    heading: 'Core rules',
    intro: 'The right panel and the bottom panel follow different rules. Each row shows how they differ, or says when they are the same.',
    table: {
      columns: ['Property', 'Right panel', 'Bottom panel'],
      rows: [
        ['Opens from', 'The right edge, beside the page.', 'The bottom edge, over the page.'],
        ['Dismiss', 'X button top right, in line with the title, and a Cancel button in the footer.', 'X button top right, in line with the title. No Cancel.'],
        ['Actions', 'Bottom right in a pinned footer. Cancel to the left of the primary.', 'Top right of the header, before the X. Small outlined primary buttons, no footer, no Cancel.'],
        ['Edge', 'A 1px border separates the panel from the content behind it.', 'A 1px border separates the panel from the page. No drop shadow.'],
        [
          'Layout',
          'Push: sits below the global header, content shifts left, no backdrop. Overlay: covers the global header and the full viewport with a 50% black backdrop, and nothing is pushed.',
          'Sits over the page. There is no push mode and no backdrop.',
        ],
        [
          'Background scroll',
          'Push: the background stays interactive. Overlay: background scroll is locked while the panel is open.',
          'The page stays interactive and scroll is not locked.',
        ],
        [
          'Size',
          'Width presets: narrow 320px, medium 400px, wide 520px. Assistants: 400px by default. Query editor and creation panels: 520px. Drag the left edge to resize, where allowed.',
          'Height: 360px by default. Drag the top edge between 200px and 90% of the viewport height.',
        ],
        [
          'Resize handle',
          'Vertical separator on the left edge. Left and Right arrow keys, Home and End.',
          'Small pill with a dotted grip centered on the top edge. Up and Down arrow keys, Home and End. No highlight line when dragged.',
        ],
        [
          'Persistence',
          'The assistant panel stays open until the user closes it. Conversation history does not persist between sessions. This is how the system works today and may change later.',
          'Stays open until the user closes it.',
        ],
        [
          'Unsaved state',
          'Dismissing a panel with unsaved content shows a confirmation. Title: "Discard changes?" Body: "Your progress will be lost." Actions: Discard (secondary) and Keep Editing (primary).',
          'The same confirmation, if the panel holds unsaved content.',
        ],
        [
          'One panel at a time',
          'Only one panel can be open at a time. Opening a second while unsaved content exists shows "Discard changes?", then replaces the current panel.',
          'The same rule applies across both types.',
        ],
        [
          'Secondary views',
          'A CTA inside a panel can open a secondary view in place of the original, at the same width, with a back arrow in the header to return.',
          'Not used.',
        ],
      ],
    },
  },
  {
    heading: 'Right panel widths',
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
    heading: 'Bottom panel',
    intro: 'These rules apply only to the bottom panel. See Core rules for how it differs from the right panel.',
    rules: [
      'It comes up from the bottom edge and sits over the page. There is no backdrop and no scroll lock, so the page stays visible and interactive. It has no push mode.',
      'Users drag the top edge up or down to change its height. The keyboard separator uses the Up, Down, Home and End keys.',
      'It starts at 360px and can be dragged between 200px and 90% of the viewport height.',
      'Use the compact detail panel. The title is smaller than the page title, with an optional caption such as a count. The actions sit at the top right of the header, before the X, with outlined primary buttons. Use small buttons. There is no footer.',
      'Do not add a Cancel button. The X dismisses the panel, so Cancel would do the same thing. This is the one exception to the Cancel-always rule.',
      'Put wide content such as tables in an area that scrolls horizontally and vertically inside the panel, so the header stays in place.',
    ],
  },
  {
    heading: 'Secondary views',
    intro: 'Right panel only.',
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
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Primer and Atlassian treat side sheets and drawers as modal, and Primer advises against using them for create or edit forms. Inflow's right panel is non-modal in push mode and is used for forms, following the Right Panel Specs. No source read covers a bottom panel that is dragged to resize, so treat it as an Inflow pattern. Primer requires a close button in the header.`,
    links: [
      link('Primer: Dialog guidelines (side sheets)', 'https://primer.style/components/dialog/guidelines'),
      link('Atlassian: Drawer usage', 'https://atlassian.design/components/drawer/usage'),
      link('WAI-ARIA Authoring Practices: Dialog (modal)', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'),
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
      'Overlay mode hides the backdrop from assistive technology and locks page scroll. The bottom panel has no backdrop and does not lock scroll.',
      'In the bottom panel the resize separator is horizontal and uses the Up, Down, Home and End keys.',
      'The detail panel title is a heading and its close button is named "Close detail panel". The back arrow, when onBack is set, is named "Back" and sits before the title.',
      'Actions are real buttons in DOM order: Cancel, then the primary action. They sit in the footer, or in the header of a bottom panel, which has no Cancel. A disabled primary action is removed from the tab order, so tell people which fields are required.',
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
