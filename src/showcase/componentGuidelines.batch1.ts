import type { GuidelineLink, GuidelineSection } from './GuidelineSections';

/*
 * Guidelines for the first batch of component pages (Phase 2): Button, Tooltip, Alert, Toast, Snackbar, Tabs,
 * Switch, Checkbox, Radio, Select and Autocomplete. They use the same headings as every other page; see
 * componentGuidelines.format.test.ts. Each page lists the design systems it was checked against.
 *
 * Material Design 3, Adobe Spectrum and Shopify Polaris could not be read when these were written (Material is
 * rendered in the browser, Spectrum returned 404 and Polaris redirects to a landing page), so the checks rest on
 * the systems named in each "Industry references" section and on the W3C ARIA Authoring Practices.
 */

const CAPITALIZATION_PAGE = 'the Capitalization page';

const CARBON = 'https://carbondesignsystem.com/components';
const ATLASSIAN = 'https://atlassian.design/components';
const GOVUK = 'https://design-system.service.gov.uk/components';
const PRIMER = 'https://primer.style/components';
const APG = 'https://www.w3.org/WAI/ARIA/apg/patterns';

const link = (label: string, href: string): GuidelineLink => ({ label, href });

const NOT_READ =
  'Material Design 3, Adobe Spectrum and Shopify Polaris could not be read, so these rules are checked against the systems below.';

/** The same table on every message page, so people can pick between them from any of the three. */
const MESSAGE_CHOOSING: GuidelineSection = {
  heading: 'Choosing between',
  intro: 'Pick the message that matches how long it should stay and whether people must respond.',
  table: {
    columns: ['Use', 'When'],
    rows: [
      ['Alert', 'A message about the page or a section that stays until it is fixed or dismissed. One line.'],
      ['Toast (ThemedToast)', 'Prominent guidance or a persistent page-level message, with at most one short action. One line.'],
      ['Snackbar', 'A short confirmation of something the user just did. It can disappear.'],
      ['Dialog', 'A message that people must answer before they can continue.'],
      ['Field error text', 'A problem with one form field.'],
    ],
  },
};

/** The same table on every choice-control page. */
const CHOICE_CHOOSING: GuidelineSection = {
  heading: 'Choosing between',
  intro: 'Pick the control from what people are choosing and when the choice takes effect.',
  table: {
    columns: ['Use', 'When'],
    rows: [
      ['Switch', 'A setting with two states that takes effect immediately, with no Save step.'],
      ['Checkbox', 'Zero or more options in a form, or one option that applies when the form is saved.'],
      ['Radio group', 'Exactly one option from a short list that people should compare side by side.'],
      ['Select', 'Exactly one option from a list that is too long for radio buttons.'],
      ['Autocomplete', 'One or several options from a long list, when typing to search helps or people can add their own value.'],
    ],
  },
};

const SEVERITY_TABLE: GuidelineSection = {
  heading: 'Variants',
  intro: 'Severity sets the icon and the color. Do not rely on color alone: the text must say what happened.',
  table: {
    columns: ['Severity', 'Use for'],
    rows: [
      ['Error', 'Something failed or is blocking the user.'],
      ['Warning', 'Something may cause a problem if it is ignored.'],
      ['Info', 'Neutral information that helps people with the task.'],
      ['Success', 'Confirms that something went well, when the interface does not already make that obvious.'],
    ],
  },
};

/* ------------------------------------------------------------------ Button */

export const BUTTON_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For an action on the current page, such as saving, adding or deleting.',
      'To submit a form or confirm a decision in a dialog or panel.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'To go to another page. Use a link.',
      'For a setting that applies as soon as it is changed. Use a switch.',
      'For a long list of related actions. Use a menu.',
      'As a second filled primary in the same view. Use an outlined button.',
    ],
  },
  {
    heading: 'Variants',
    table: {
      columns: ['Variant', 'Use for'],
      rows: [
        ['Filled (contained)', 'The main action of a page header, a dialog or a panel footer. One per surface.'],
        ['Outlined', 'Secondary actions such as Cancel, and every action inside the page body.'],
        ['Text', 'Low-emphasis actions inside a form, such as "+ Add Condition".'],
        ['Error color', 'Destructive actions such as Delete.'],
        ['Small size', 'Compact surfaces, such as the header of a bottom panel.'],
      ],
    },
  },
  {
    heading: 'Where actions go',
    rules: [
      'Page header: top right, with the filled primary furthest right.',
      'Page body: outlined primary buttons.',
      'Dialog: right-aligned in the footer, with Cancel to the left of the primary.',
      'Right panel: bottom right in the footer, with Cancel. Bottom panel: small outlined buttons at the top right of the header, before the X, with no Cancel.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'Use one filled primary per surface.',
      'Disable the primary while mandatory fields are empty, and enable it once they are filled. Where the reason is not obvious, mark the required fields.',
      'Ask for confirmation before a destructive action, in a dialog that says what will be lost.',
      'Give an icon-only button an accessible name and a tooltip.',
      'Do not put a tooltip on a disabled button.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Labels use Title Case, per ${CAPITALIZATION_PAGE} ("Save Changes"). Other design systems use sentence case, so this is an Inflow rule.`,
      'Start with a verb and name the result: "Delete Items", not "OK" or "Yes". Cancel, Close and Done are fine as they are.',
      'Keep labels short enough to stay on one line.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Button', 'It runs an action on the current page.'],
        ['Link', 'It goes to another page or place.'],
        ['Menu', 'It groups several related actions behind one control.'],
        ['Switch', 'It changes a setting immediately.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Label the primary "Save Changes".', 'Label it "OK" or "Submit".'],
        ['Use one filled primary per surface.', 'Put two filled buttons side by side.'],
        ['Use a link to go to another page.', 'Style a button as a link to navigate.'],
        ['Give an icon-only button a tooltip and an accessible name.', 'Leave an icon-only button unlabeled.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Dialog and panels: where Cancel and the primary go.',
      'Menu: several actions behind one control.',
      'Tooltip: names an icon-only button.',
      'Switch: a setting that applies immediately.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Primer and GOV.UK advise against disabled buttons. Inflow keeps the primary disabled until mandatory fields are filled, as set in its design mocks.`,
    links: [
      link('Carbon: Button usage', `${CARBON}/button/usage/`),
      link('Atlassian: Button usage', `${ATLASSIAN}/button/usage`),
      link('Primer: Button guidelines', `${PRIMER}/button/guidelines`),
      link('GOV.UK: Button', `${GOVUK}/button/`),
      link('WAI-ARIA Authoring Practices: Button', `${APG}/button/`),
    ],
  },
];

export const BUTTON_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Button renders a native button, so Space and Enter activate it and it is in the tab order.',
      'A disabled button leaves the tab order and cannot take focus.',
      'An icon-only button has no accessible name unless you set aria-label.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'There is no built-in pending state, so nothing prevents a double submit while an action runs.',
      'The outlined button border is 1.70:1 on white, under the 3:1 guideline for non-text contrast. The label passes AA. This is a recorded design exception in DESIGN.md.',
    ],
  },
];

/* ----------------------------------------------------------------- Tooltip */

export const TOOLTIP_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To name an icon-only button.',
      'To add a short, optional hint to a control, on hover and on keyboard focus.',
      'To show the full text of a label that is cut off and cannot be made longer.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For information people need to complete the task. Show it on the page, for example in helper text or an inline alert.',
      'On a control that already shows the same text as a visible label.',
      'On a disabled control. Explain why it is disabled next to it instead.',
      'For links, buttons or other interactive content. A tooltip cannot take focus. Use a dialog or a panel.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'A tooltip opens on hover and on keyboard focus, and closes on Esc and when focus leaves the control.',
      'It appears after a short delay (100ms by default), and on touch only after a long press.',
      'Do not rely on a tooltip on touch devices. Anything people must read belongs on the page.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      'Keep it to one short line: one or two words for an icon-only button.',
      `Tooltips use sentence case, per ${CAPITALIZATION_PAGE} ("Copy to clipboard").`,
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Tooltip', 'A brief, optional hint that appears on hover or focus.'],
        ['Helper text', 'Information people need while filling in a field.'],
        ['Inline alert', 'A message about the state of the page.'],
        ['Dialog or panel', 'Rich or interactive content that needs focus.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Name an icon-only button: "Delete".', 'Repeat a visible label: a "Save Changes" button with a "Save changes" tooltip.'],
        ['Keep to one short line.', 'Write paragraphs or add links in a tooltip.'],
        ['Put the reason a control is disabled next to it.', 'Put a tooltip on the disabled control.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Button: icon-only buttons need a tooltip.',
      'Alert: a persistent message inside the page.',
      'Dialog: rich content that needs focus.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Carbon also has a toggletip for interactive content that opens on click. Inflow has no toggletip or popover yet.`,
    links: [
      link('Carbon: Tooltip usage', `${CARBON}/tooltip/usage/`),
      link('Atlassian: Tooltip usage', `${ATLASSIAN}/tooltip/usage`),
      link('Primer: Tooltip guidelines', `${PRIMER}/tooltip/guidelines`),
      link('WAI-ARIA Authoring Practices: Tooltip', `${APG}/tooltip/`),
    ],
  },
];

export const TOOLTIP_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Tooltip opens on hover and keyboard focus and closes on Esc.',
      'A string title becomes the aria-label of the control, so an icon-only button gets its accessible name from it.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The same aria-label replaces the visible text of a control that has a label, so a tooltip on a labeled button changes what a screen reader announces. Use a tooltip on icon-only controls, or set describeChild.',
      'A disabled control cannot show a tooltip, because it does not fire pointer or focus events.',
    ],
  },
];

/* ------------------------------------------------------------------- Alert */

export const ALERT_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To tell people about something that affects the page or a section, next to the content it applies to.',
      'For a message that should stay until the cause is fixed or the user dismisses it.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For a problem with one form field. Use the field error text.',
      'To confirm something the user just did. Use a Snackbar.',
      'For a message that people must answer before they continue. Use a Dialog.',
      'For long messages. The alert shows one line and cuts the rest off with an ellipsis.',
    ],
  },
  SEVERITY_TABLE,
  {
    heading: 'Behavior',
    rules: [
      'An alert does not hide on its own.',
      'Show one alert per section. If there are several messages, combine them or show the most important.',
      'Add onClose only when people can safely ignore the message. Do not make an error dismissible until it is resolved.',
      'Place the alert next to the content it describes, or above the page title when it applies to the whole page.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      'Say what happened, then what to do next. Warnings and errors always include a next step.',
      `Write messages in sentence case, per ${CAPITALIZATION_PAGE}.`,
      'Keep the message short enough for one line.',
    ],
  },
  MESSAGE_CHOOSING,
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Say what to do next: "Upload failed. Check the file size and try again."', 'Say only "Error".'],
        ['Combine related messages into one alert.', 'Stack several alerts at the top of a page.'],
        ['Use the field error text for a field problem.', 'Use an alert for a field problem.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Toast (ThemedToast): prominent guidance with a short action.',
      'Snackbar: a short confirmation that can disappear.',
      'Dialog: a message that people must answer.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Systems name this component a banner, a notification or an inline message.`,
    links: [
      link('Primer: Banner guidelines', `${PRIMER}/banner/guidelines`),
      link('GOV.UK: Notification banner', `${GOVUK}/notification-banner/`),
      link('Atlassian: Flag usage', `${ATLASSIAN}/flag/usage`),
      link('Carbon: Notification usage', `${CARBON}/notification/usage/`),
      link('WAI-ARIA Authoring Practices: Alert', `${APG}/alert/`),
    ],
  },
];

export const ALERT_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'ThemedAlert renders an MUI Alert, which has role="alert" for every severity, so a screen reader announces it as soon as it appears.',
      'Each severity has its own icon, so the meaning does not depend on color alone.',
      'The close button is only shown when you pass onClose.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'role="alert" interrupts a screen reader even for info and success. ThemedToast uses role="status" for those two.',
      'A long message is cut off by the ellipsis with no way to read the rest.',
    ],
  },
];

/* ------------------------------------------------------------------- Toast */

export const TOAST_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For prominent guidance, for example in documentation, or a persistent page-level message.',
      'When the message needs at most one short action.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For a short confirmation that can disappear. Use a Snackbar. Despite its name, ThemedToast does not time out.',
      'For a problem with one form field. Use the field error text.',
      'For a message that people must answer before they continue. Use a Dialog.',
      'For multiline content in a product screen. It shows one line and has a fixed height.',
    ],
  },
  SEVERITY_TABLE,
  {
    heading: 'Behavior',
    rules: [
      'ThemedToast is an inline banner. It stays until the user dismisses it with onClose or the cause is resolved.',
      'Informational guidance has no action or dismiss button unless the product flow needs one.',
      'It takes one action, as a single underlined text button.',
      'Show one at a time. Do not stack banners.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      'Use a short title, then one line of explanation.',
      'Name the action by what it does or where it goes, not "here" or "Learn more".',
      `Write messages in sentence case, per ${CAPITALIZATION_PAGE}.`,
    ],
  },
  MESSAGE_CHOOSING,
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Use ThemedToast for guidance that should stay visible.', 'Use it for "Saved." confirmations. Use a Snackbar.'],
        ['Keep the title and message to one line.', 'Put paragraphs in it.'],
        ['Use ThemedToast instead of restyling an MUI Alert.', 'Recreate the toast treatment by hand.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Alert: an inline message with the MUI Alert layout.',
      'Snackbar: a short confirmation that can disappear.',
      'Dialog: a message that people must answer.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Other systems call a persistent message like this a banner, and use "toast" for a transient message. In Inflow, ThemedToast is the banner and the Snackbar is the transient message.`,
    links: [
      link('Primer: Banner guidelines', `${PRIMER}/banner/guidelines`),
      link('GOV.UK: Notification banner', `${GOVUK}/notification-banner/`),
      link('Atlassian: Flag usage', `${ATLASSIAN}/flag/usage`),
      link('Carbon: Notification usage', `${CARBON}/notification/usage/`),
      link('WAI-ARIA Authoring Practices: Alert', `${APG}/alert/`),
    ],
  },
];

export const TOAST_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'Info and success use role="status", which a screen reader announces politely.',
      'Warning and error use role="alert", which a screen reader announces immediately.',
      'The action is a native button, so it is in the tab order and works with Space and Enter.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The message is one line with a fixed height, so a long message is cut off by the ellipsis.',
    ],
  },
];

/* ---------------------------------------------------------------- Snackbar */

export const SNACKBAR_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For a short confirmation of something the user just did, such as "Item added to cart."',
      'For a low-priority message that needs no response.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For an error or warning that people must act on. Use an alert or a dialog.',
      'For anything people must not miss. A snackbar can disappear.',
      'For long messages, or messages with more than one action.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'MUI does not hide a snackbar on its own. Set autoHideDuration for a confirmation, and never auto-hide an error or a warning.',
      'The timer pauses while the pointer is over the snackbar and while the window is not focused.',
      'The snackbar closes on Esc. onClose receives the reason, so you decide what to do.',
      'The default position is the bottom left. Keep the same position everywhere in a product.',
      'Show one at a time. Add at most one action, and give people another way to reach it, because the snackbar can disappear.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Messages use sentence case and end with a period, per ${CAPITALIZATION_PAGE} ("Item added to cart.").`,
      'Say what happened. "Success" alone does not.',
    ],
  },
  MESSAGE_CHOOSING,
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Confirm a completed action: "Item added to cart."', 'Report an error that people must fix.'],
        ['Add one action such as "Undo".', 'Add several buttons.'],
        ['Keep errors on the page.', 'Auto-hide an error.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Toast (ThemedToast): persistent guidance with a short action.',
      'Alert: a message that stays until it is fixed.',
      'Dialog: a message that people must answer.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Carbon puts toasts at the top right and Atlassian puts flags at the bottom left, so position is a product decision.`,
    links: [
      link('Carbon: Notification usage', `${CARBON}/notification/usage/`),
      link('Atlassian: Flag usage', `${ATLASSIAN}/flag/usage`),
      link('WAI-ARIA Authoring Practices: Alert', `${APG}/alert/`),
    ],
  },
];

export const SNACKBAR_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI SnackbarContent has role="alert", so a screen reader announces the message when it appears.',
      'Esc closes the snackbar and calls onClose with the reason "escapeKeyDown".',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'People cannot extend the time before an auto-hide, so keep anything important on the page too.',
      'role="alert" interrupts a screen reader, which is more than a routine confirmation needs.',
    ],
  },
];

/* -------------------------------------------------------------------- Tabs */

export const TABS_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To switch between related views of the same content on one page, one view at a time.',
      'When each view makes sense on its own and people rarely need to compare views.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'To move between pages or product areas. Use ThemedAppNav or links.',
      'For steps in a process. Use a Stepper.',
      'For content that people need to compare or see at once. Use sections or a table.',
      'For more than a handful of tabs. ThemedTabs does not wrap or scroll.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'Select the first tab by default.',
      'Order tabs by importance or how often people use them.',
      'Selecting a tab changes the panel only. It does not change the page.',
      'Avoid disabled tabs. If a tab has no content, remove it.',
      'Avoid nesting tabs inside tabs.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      'Keep labels to one or two words.',
      'An icon supports the label. It does not replace it.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Tabs', 'Related views of the same content, one at a time.'],
        ['App Nav or links', 'Moving between pages or product areas.'],
        ['Stepper', 'Steps that people complete in order.'],
        ['Accordion', 'Several sections on one page that people open and close.'],
        ['Toggle button group', 'Switching a view mode or a filter inside a toolbar.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Use short labels such as "Overview" and "Activity".', 'Use long labels that wrap or crowd the row.'],
        ['Keep each panel complete on its own.', 'Make people switch tabs to finish one task.'],
        ['Remove a tab with no content.', 'Leave it disabled with no explanation.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'App Nav: navigation between product areas.',
      'Stepper: steps in a process.',
      'Accordion: sections that open and close.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} The Capitalization page does not cover tab labels yet.`,
    links: [
      link('Carbon: Tabs usage', `${CARBON}/tabs/usage/`),
      link('Atlassian: Tabs usage', `${ATLASSIAN}/tabs/usage`),
      link('Primer: UnderlineNav guidelines', `${PRIMER}/underline-nav/guidelines`),
      link('GOV.UK: Tabs', `${GOVUK}/tabs/`),
      link('WAI-ARIA Authoring Practices: Tabs', `${APG}/tabs/`),
    ],
  },
];

export const TABS_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'ThemedTabs uses role="tablist" with an aria-label, role="tab" with aria-selected and aria-controls, and role="tabpanel" with aria-labelledby.',
      'Only the selected tab is in the tab order. Left and Right arrows move between enabled tabs and wrap at the ends, and Home and End jump to the first and last.',
      'The arrow keys select a tab as soon as it gets focus (automatic activation), which suits panels that load quickly. Enter and Space also select.',
      'Only the selected panel is rendered.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The panel has no tabindex, so a panel with no focusable content is skipped by keyboard users.',
      'ThemedTabs keeps each tab on one line and shares the width, so many tabs overflow instead of scrolling.',
      'MUI Tabs moves focus with the arrow keys and selects on Enter or Space by default, so it behaves differently from ThemedTabs.',
    ],
  },
];

/* ------------------------------------------------------------------ Switch */

export const SWITCH_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For a setting with two states that takes effect as soon as it is changed.',
      'For a setting that is easy to reverse.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'When the change needs a Save or Confirm step. Use a checkbox.',
      'For more than two options. Use radio buttons or a select.',
      'For an action such as Delete. Use a button with a confirmation.',
      'As a replacement for a checkbox in a form that is submitted.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'The change applies as soon as the switch is toggled. Confirm only if it is hard to undo.',
      'The label stays the same in both states. The switch itself shows the state.',
      'Explain why a switch is disabled next to it.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      'Name the setting, not the action: "Email notifications", not "Turn on email notifications".',
      `Switch labels use sentence case, per ${CAPITALIZATION_PAGE}.`,
    ],
  },
  CHOICE_CHOOSING,
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Use a switch for "Email notifications" that saves immediately.', 'Use a switch for a setting that needs a Save button.'],
        ['Keep the label the same when the state changes.', 'Change it between "Turn on" and "Turn off".'],
        ['Use radio buttons for three or more options.', 'Stack switches to pick one of several.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Checkbox: a choice that is saved with a form.',
      'Radio: exactly one option from a short list.',
      'Button: an action rather than a setting.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Carbon puts state text beside the toggle, while Atlassian and Primer keep one constant label. Inflow keeps one constant label.`,
    links: [
      link('Carbon: Toggle usage', `${CARBON}/toggle/usage/`),
      link('Atlassian: Toggle usage', `${ATLASSIAN}/toggle/usage`),
      link('Primer: Toggle switch guidelines', 'https://primer.style/product/components/toggle-switch/guidelines/'),
      link('WAI-ARIA Authoring Practices: Switch', `${APG}/switch/`),
    ],
  },
];

export const SWITCH_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Switch renders a native checkbox input with role="switch", and Space toggles it.',
      'The accessible name comes from a FormControlLabel or from an aria-label on the input.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'Nothing sets a name for you. A switch with no label or aria-label is announced without a name.',
    ],
  },
];

/* ---------------------------------------------------------------- Checkbox */

export const CHECKBOX_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To pick zero, one or several options from a list.',
      'For one option that applies when the form is saved, such as "Receive email updates".',
      'For a parent that selects or clears a group of child checkboxes.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'To choose one option from several. Use radio buttons.',
      'For a setting that applies immediately. Use a switch.',
      'To run an action. Use a button.',
      'For a long list that people need to search. Use a multi-select autocomplete.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'A checkbox is checked or unchecked. A parent can also be indeterminate, when only some children are checked.',
      'Clicking an indeterminate parent selects all children. Clicking it again clears them.',
      'Do not pre-select options that people should decide for themselves.',
      'Group related checkboxes under a visible label, in a fieldset with a legend.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Checkbox labels use sentence case, per ${CAPITALIZATION_PAGE}.`,
      'Keep labels short and let them wrap under the control. Do not truncate them.',
      'Do not end a label with punctuation.',
    ],
  },
  CHOICE_CHOOSING,
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Use a checkbox for an option that is saved with the form.', 'Use a checkbox for an action.'],
        ['Group related checkboxes under one label.', 'Scatter them with no shared label.'],
        ['Let people choose from an unchecked list.', 'Pre-select options on their behalf.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Checkbox Group: related checkboxes with a shared label.',
      'Switch: a setting that applies immediately.',
      'Radio: exactly one option.',
      'Autocomplete: a multi-select for long lists.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Carbon and GOV.UK do not pre-select checkboxes. No page read gave guidance for a single agreement checkbox.`,
    links: [
      link('Carbon: Checkbox usage', `${CARBON}/checkbox/usage/`),
      link('Atlassian: Checkbox usage', `${ATLASSIAN}/checkbox/usage`),
      link('GOV.UK: Checkboxes', `${GOVUK}/checkboxes/`),
      link('WAI-ARIA Authoring Practices: Checkbox', `${APG}/checkbox/`),
    ],
  },
];

export const CHECKBOX_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Checkbox renders a native checkbox input, so Space toggles it and it is in the tab order.',
      'The accessible name comes from a FormControlLabel or from an aria-label on the input.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The indeterminate state has not been checked with a screen reader.',
      'A group needs a visible label (a fieldset with a legend, or aria-labelledby). Nothing adds it for you.',
    ],
  },
];

/* ------------------------------------------------------------------- Radio */

export const RADIO_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To choose exactly one option from a short list that people should compare side by side.',
      'For two or more options that exclude each other.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'To choose zero or more options. Use checkboxes.',
      'For a long list. Use a select or an autocomplete.',
      'For a setting that applies immediately. Use a switch.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'Put the radios in a group with a visible label, and list the options vertically. Use a horizontal row only for two short options.',
      'Arrow keys move between the options and select them. Tab moves into and out of the group.',
      'Pre-select an option only when it is the safest and most likely choice. Never pre-select a high-risk option.',
      'Add "Other" or "None" when the options are not complete.',
      'Switch to a select when the list is long enough that people must scroll to see every option. No design system gives a number.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      'Radio labels use sentence case, like checkbox and switch labels.',
      'Keep labels short and let them wrap under the control. Do not truncate them.',
    ],
  },
  CHOICE_CHOOSING,
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Show every option so people can compare them.', 'Hide three options in a select.'],
        ['Add "None" when no answer is valid.', 'Force a choice that does not apply.'],
        ['Label the group.', 'Leave the group without a label.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Radio Group: radios with a shared label.',
      'Checkbox: zero or more options.',
      'Select: one option from a longer list.',
      'Switch: a setting with two states.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Atlassian pre-selects a safe default, while GOV.UK and Carbon do not pre-select radios. This page follows Atlassian. The Capitalization page lists checkbox and switch labels as sentence case but does not list radio labels yet.`,
    links: [
      link('Carbon: Radio button usage', `${CARBON}/radio-button/usage/`),
      link('Atlassian: Radio usage', `${ATLASSIAN}/radio/usage`),
      link('GOV.UK: Radios', `${GOVUK}/radios/`),
      link('WAI-ARIA Authoring Practices: Radio group', `${APG}/radio/`),
    ],
  },
];

export const RADIO_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Radio renders a native radio input. Radios with the same name form a group, so the arrow keys move and select, and Tab enters and leaves the group.',
      'The accessible name comes from a FormControlLabel.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The group needs a visible label that is linked with aria-labelledby. Nothing adds it for you.',
    ],
  },
];

/* ------------------------------------------------------------------ Select */

export const SELECT_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To pick exactly one option from a list that is too long for radio buttons, in limited space.',
      'When the options are known and fixed.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For two or three options. Use radio buttons.',
      'To choose several options from a small set. Use checkboxes.',
      'For a long list that people need to search, or when they can add a value. Use an autocomplete.',
      'For actions. Use a menu.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'Give every select a visible label above the field. A placeholder is not a label, and it must not hold important information.',
      'Reduce the number of options first where you can.',
      'Order options so people can scan them: most common first, or alphabetical when nothing else applies.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Form labels use sentence case, per ${CAPITALIZATION_PAGE} ("Email address").`,
      'Keep option labels short and parallel in structure.',
    ],
  },
  {
    heading: 'Choosing between',
    intro: 'Select and autocomplete cover the same job at different list sizes. See the table for the other controls.',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Radio group', 'A short list that people should compare side by side.'],
        ['Select', 'A longer list of fixed options where picking is enough.'],
        ['Autocomplete', 'A long list where typing to search helps, several values, or a value that is not in the list.'],
        ['Checkbox group', 'Several options from a small set.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Label the field above it.', 'Use the placeholder as the only label.'],
        ['Use radio buttons for two or three options.', 'Use a select for two options.'],
        ['Use an autocomplete for a list people must search.', 'Make people scroll through a long select.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Autocomplete: a long or searchable list.',
      'Radio: a short list to compare.',
      'Menu: a list of actions.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} GOV.UK calls the select a last resort, while Carbon calls it the default for limited space. The Capitalization page does not cover select options yet.`,
    links: [
      link('Carbon: Dropdown usage', `${CARBON}/dropdown/usage/`),
      link('Atlassian: Select usage', `${ATLASSIAN}/select/usage`),
      link('GOV.UK: Select', `${GOVUK}/select/`),
      link('WAI-ARIA Authoring Practices: Combobox', `${APG}/combobox/`),
    ],
  },
];

export const SELECT_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Select opens a listbox. The arrow keys move through the options, Enter selects and Esc closes.',
      'The accessible name comes from the field label.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'GOV.UK reports that people find a select hard to close, type in and scroll, which is why a long list should be an autocomplete.',
    ],
  },
];

/* ------------------------------------------------------------ Autocomplete */

export const AUTOCOMPLETE_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For a long list, where typing to search helps people find an option.',
      'When people can choose several values, or enter a value that is not in the list.',
      'For filters on a table column or a toolbar.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For a short list. Use radio buttons or a select.',
      'For actions. Use a menu.',
      'For a value that people can only type freely. Use a text field.',
    ],
  },
  {
    heading: 'Variants',
    table: {
      columns: ['Pattern', 'Use for'],
      rows: [
        ['Single select', 'One option from a long list.'],
        ['Multi-select with checkboxes', 'Several values, shown as chips. Show as many chips as fit on one line, then "+N" with a tooltip.'],
        ['Multi-select filter (select, then clear)', 'A filter. Nothing selected means no filter, so there is no Select all. Clear with the X.'],
        ['Multi-select filter with Select all', 'A short list where selecting everything is a real action. Select all is tri-state.'],
        ['Long-list filter (table column)', 'A popover with search, a Select all that acts on the rows the search leaves, a scrolling checkbox list and Clear.'],
        ['Compact header filter', 'A borderless filter in a toolbar, with the name inline before the value.'],
        ['Creatable (free solo)', 'People can type a value that is not in the list.'],
        ['Grouped options with a path', 'Options with the same name in different groups. Each row shows its path, and search matches the path.'],
      ],
    },
  },
  {
    heading: 'Behavior',
    rules: [
      'Set disableClearable on a field that always needs a value, such as priority or status. Keep the clear icon on optional fields and filters.',
      'Give every autocomplete a visible label. A placeholder is not a label.',
      'Show a loading state while the options load.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Form labels use sentence case, per ${CAPITALIZATION_PAGE}.`,
      'Keep option labels short. When names repeat in different groups, show the path to tell them apart.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Radio group', 'A short list that people should compare side by side.'],
        ['Select', 'A longer list of fixed options where picking is enough.'],
        ['Autocomplete', 'A long list where typing to search helps, several values, or a value that is not in the list.'],
        ['Checkbox group', 'Several options from a small set.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Use an autocomplete when people know part of the name.', 'Use it for four options.'],
        ['Use disableClearable on required fields.', 'Offer a clear icon on a field that must have a value.'],
        ['Show a path when names repeat.', 'List identical names with no way to tell them apart.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Select: one option from a fixed list.',
      'Checkbox: several options from a small set.',
      'Text Field: free text.',
    ],
  },
  {
    heading: 'Industry references',
    intro: `${NOT_READ} Carbon calls this a combo box and lists it on its Dropdown page. No page read gave a rule for creating new values or a number for when to start searching.`,
    links: [
      link('Carbon: Dropdown usage (combo box)', `${CARBON}/dropdown/usage/`),
      link('Atlassian: Select usage', `${ATLASSIAN}/select/usage`),
      link('GOV.UK: Select', `${GOVUK}/select/`),
      link('WAI-ARIA Authoring Practices: Combobox', `${APG}/combobox/`),
    ],
  },
];

export const AUTOCOMPLETE_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Autocomplete follows the combobox pattern: the input is a combobox and the options are a listbox.',
      'The arrow keys move through the options, Enter selects and Esc closes the list.',
      'The limit-tags demos add a "+N" chip with an aria-label and a polite live summary.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The "+N" summary is a showcase pattern. A product screen has to add its own aria-label and live summary.',
    ],
  },
];
