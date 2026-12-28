import type { GuidelineSection } from './GuidelineSections';

/*
 * Guidelines for the second batch of component pages (Phase 2): Text Field, Menu, Toggle Button, Checkbox Group and
 * Radio Group. Same headings as every other page; see componentGuidelines.format.test.ts. The rules were checked
 * against Carbon, Atlassian, Primer, GOV.UK and the W3C ARIA Authoring Practices.
 */

const CAPITALIZATION_PAGE = 'the Capitalization page';

/* -------------------------------------------------------------- Text field */

export const TEXTFIELD_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To enter a single line of text or a short value, such as a name or an email address.',
      'For longer text, use the multiline field.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'When the answers come from a fixed list. Use radio buttons, a select or an autocomplete.',
      'For a date or a time. Use the date picker.',
      'For a setting that is on or off. Use a switch or a checkbox.',
    ],
  },
  {
    heading: 'Variants',
    table: {
      columns: ['Variant', 'Use for'],
      rows: [
        ['Single line', 'A short value.'],
        ['Multiline', 'Longer text, such as a description.'],
        ['Read-only', 'A value that people can select and copy but not change.'],
        ['Disabled', 'A field that is not available right now.'],
        ['Error', 'A value that cannot be accepted. The error text replaces the helper text.'],
        ['Small size', 'Small is the Inflow default. Use it in right panels and other compact layouts.'],
      ],
    },
  },
  {
    heading: 'Behavior',
    rules: [
      'Give every field a visible label. A placeholder is not a label, and it must not hold important information.',
      'Use helper text for a format or a hint that people need while typing. Keep it to one short sentence.',
      'Say what went wrong and how to fix it, in the words of the label: "Enter an email address."',
      'Validate when people leave the field and again on submit. Do not show an error before they have had a chance to type.',
      'Mark required fields with the required asterisk, and mark them the same way across a form.',
      'Match the width of the field to the value it expects.',
      'When a value has a limit, show the count against the limit.',
      'Do not use a number field for codes or IDs. Use a text field with inputMode="numeric".',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Labels use sentence case with no trailing colon, per ${CAPITALIZATION_PAGE} ("Email address").`,
      `Helper text uses sentence case, per ${CAPITALIZATION_PAGE}.`,
      'Placeholder text, if you use it, is optional and uses sentence case ("Enter your email").',
      'Error messages use sentence case and end with a period.',
      'Keep labels short.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Text field', 'Free text on one line.'],
        ['Multiline text field', 'Free text that runs over several lines.'],
        ['Select', 'One option from a fixed list.'],
        ['Autocomplete', 'An option from a long list, or a value that may not be in the list.'],
        ['Date picker', 'A date or a date range.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Label the field: "Email address".', 'Use the placeholder as the only label.'],
        ['Write "Enter an email address."', 'Write "Invalid input."'],
        ['Set the width to fit the value.', 'Stretch every field to the full width.'],
        ['Use the small size in a right panel.', 'Mix sizes in one form.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Select: one option from a fixed list.',
      'Autocomplete: a long or searchable list.',
      'Date Picker: dates and ranges.',
      'Right Panel: forms use the small size.',
    ],
  },
];

export const TEXTFIELD_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI TextField gives the input an id and links the label to it, so the label is the accessible name.',
      'Helper and error text are linked to the input with aria-describedby, and an error sets aria-invalid.',
      'required sets the native required attribute as well as showing the asterisk.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'maxLength stops typing at the limit with no message, so people may not know why nothing happens.',
      'The character count in the helper text is not announced as it changes.',
      'There is no error summary that lists every error and moves focus to the first one after a failed submit.',
    ],
  },
];

/* -------------------------------------------------------------------- Menu */

export const MENU_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For a list of actions or links that start when the user chooses one, opened from a button.',
      'For an overflow menu that holds the less common actions of a row or a card.',
      'For picking from a short list of settings with checkboxes or radio buttons.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'To choose a value in a form. Use a select, radio buttons or an autocomplete.',
      'For a list people need to search or filter. Use an autocomplete.',
      'To hold form fields. A menu holds items, plus an optional call to action pinned below them.',
      'For a long list of actions. Keep a menu to about 12 items, and split it into groups.',
      'For submenus. ThemedMenu does not support them, and nested menus are hard to use.',
    ],
  },
  {
    heading: 'Variants',
    table: {
      columns: ['Variant', 'Use for'],
      rows: [
        ['Actions', 'Items that start something when chosen.'],
        ['Multiple choice (multiple)', 'Several checkable items. The menu stays open so people can toggle more than one.'],
        ['Single choice (radio)', 'One checkable item. Choosing it closes the menu.'],
        ['Grouped sections', 'A long menu split into named groups.'],
        ['Locked items', 'Items that are visible but not available yet, such as a feature outside the plan.'],
        ['Header row and call to action', 'A menu scoped to one product or feature, with an upgrade or enable button pinned below the items.'],
        ['Dense', 'A compact menu for tight spaces.'],
      ],
    },
  },
  {
    heading: 'Behavior',
    rules: [
      'Put the most used item first, and group related items.',
      'Separate groups with a divider (dividerBefore) or a group label (groupLabel).',
      'Put a destructive item last, apart from the others with a divider.',
      'Disable an action that is not available now but may be later. Hide one that the user can never use.',
      'Use a locked item for a feature outside the user\'s plan, and use lockedTooltip to say what they get by unlocking it.',
      'Use icons on every item or on none.',
      'Show a keyboard shortcut in the item when there is one.',
      'The menu closes when the user picks an item, except in a multiple menu.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Menu items use Title Case, per ${CAPITALIZATION_PAGE} ("Download PDF").`,
      'Start an action with a verb and keep it on one line.',
      'Do not truncate labels. If one is cut off, show the full text in a tooltip.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Menu', 'A list of actions or links that start when chosen.'],
        ['Select', 'A value for a form field.'],
        ['Radio group', 'One option from a short list that people should compare.'],
        ['Toggle button group', 'Switching a view mode or a filter inside a toolbar.'],
        ['Tabs', 'Switching between related views of one page.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Group related items with a divider or a label.', 'List 20 items in one run.'],
        ['Start actions with a verb: "Download PDF".', 'Label an action with a noun: "PDF".'],
        ['Put "Delete" last, apart from the rest.', 'Put it next to a common action.'],
        ['Use a select for a form field.', 'Use a menu to pick a form value.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Select: a value for a form field.',
      'Button: the control that opens a menu.',
      'Tooltip: the full text of a cut-off label, and the reason an item is locked.',
      'Dialog: confirmation before a destructive item.',
    ],
  },
];

export const MENU_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI Menu uses role="menu" with menuitem items. ThemedMenu uses menuitemradio for single-choice items.',
      'Focus moves to the first item when the menu opens. The arrow keys move through the items, and typing a letter jumps to the next item that starts with it.',
      'Esc closes the menu and focus returns to the button that opened it.',
      'Tab closes the menu.',
      'A menu with locked items keeps them focusable, so the explanation in the tooltip can be read by keyboard.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The button that opens the menu does not get aria-haspopup or aria-expanded for you. Add them yourself.',
    ],
  },
];

/* ----------------------------------------------------------- Toggle button */

export const TOGGLEBUTTON_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'To switch a view mode, a sort or a filter inside a toolbar, with the change applied immediately.',
      'For a short set of closely related options, with one selected at a time.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'To move between pages or distinct areas. Use tabs or links.',
      'For an on or off setting. Use a switch.',
      'For a value that is saved with a form. Use radio buttons.',
      'For more than about five options. Use a radio group, a select or a menu.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'Select one option by default. In a single-select group there is no "none" state.',
      'Selecting an option applies it immediately and shows the matching content.',
      'Place the group above the content it controls, aligned left or right, never centered.',
      'Use either all icons or all text in a group, and do not change an icon to show that it is selected.',
      'Give an icon-only option a tooltip and an accessible name.',
      'For a filter, include an option that shows the full list.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Labels use sentence case, per ${CAPITALIZATION_PAGE}.`,
      'Use short nouns or noun phrases of one to three words, not actions.',
      'Keep every label on one line.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Toggle button group', 'One option at a time that changes how content is shown, applied immediately.'],
        ['Tabs', 'Related views of one page, each with its own content.'],
        ['Radio group', 'One option that is saved with a form.'],
        ['Switch', 'A setting that is on or off.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Use it to switch between "Grid" and "Table".', 'Use it to move between pages.'],
        ['Keep to two to five options.', 'Add a sixth option and let the row wrap.'],
        ['Add a tooltip to an icon-only option.', 'Use an icon whose meaning people must guess.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Tabs: related views of one page.',
      'Radio Group: one option saved with a form.',
      'Switch: an on or off setting.',
      'Menu: a longer list of choices.',
    ],
  },
];

export const TOGGLEBUTTON_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI ToggleButton is a native button with aria-pressed, and ToggleButtonGroup has role="group".',
      'Space and Enter toggle the focused button.',
      'The group is a single tab stop with a roving tabindex. The arrow keys, Home and End move focus between the buttons.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The group has no name unless you add aria-label or aria-labelledby.',
      'An exclusive group can be cleared by clicking the selected button, which passes null to onChange. Ignore null so one option always stays selected.',
    ],
  },
];

/* ---------------------------------------------------------- Checkbox group */

export const CHECKBOXGROUP_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For a set of related checkboxes that answer one question, such as which notifications to receive.',
      'When people can pick zero, one or several of the options.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For one option. Use a single checkbox.',
      'For exactly one choice. Use a radio group.',
      'For a long list that people need to search. Use a multi-select autocomplete.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'Give the group a visible label that says what the choice is about.',
      'List the options vertically. Use a row only for a few short options.',
      'Order options logically, such as most common first.',
      'Do not pre-select options that people should decide for themselves.',
      'Add a parent checkbox that selects or clears all, shown as indeterminate when only some are checked, when selecting everything is common.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Checkbox labels use sentence case, per ${CAPITALIZATION_PAGE}.`,
      'Keep labels short and do not end them with punctuation.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Checkbox group', 'Several related options, zero or more.'],
        ['Radio group', 'Exactly one option from a short list.'],
        ['Switch', 'A setting that applies immediately.'],
        ['Autocomplete (multiple)', 'Many options, or options people need to search.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Label the group: "Notify me by".', 'Leave a set of checkboxes without a label.'],
        ['Stack the options vertically.', 'Run a long row that wraps.'],
        ['Start with nothing selected.', 'Tick options on behalf of the user.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Checkbox: one option, and the parent that selects all.',
      'Radio Group: exactly one option.',
      'Autocomplete: many options with search.',
    ],
  },
];

export const CHECKBOXGROUP_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI FormGroup is a plain container. Each checkbox is a native input, so Space toggles it and every checkbox is in the tab order.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'FormGroup does not add role="group" or a name. Wrap it in a FormControl with component="fieldset" and a FormLabel with component="legend", or add role="group" and aria-labelledby.',
    ],
  },
];

/* ------------------------------------------------------------- Radio group */

export const RADIOGROUP_GUIDELINES: GuidelineSection[] = [
  {
    heading: 'When to use',
    rules: [
      'For exactly one choice from a short list that people should compare side by side.',
      'For options that exclude each other.',
    ],
  },
  {
    heading: 'When not to use',
    rules: [
      'For zero or more choices. Use a checkbox group.',
      'For a long list. Use a select or an autocomplete.',
      'For a setting that applies immediately. Use a switch.',
    ],
  },
  {
    heading: 'Behavior',
    rules: [
      'Give the group a visible label, and list the options vertically. Use a row only for two short options.',
      'Arrow keys move between the options and select them. Tab moves into and out of the group.',
      'Pre-select an option only when it is the safest and most likely choice. Never pre-select a high-risk option.',
      'Add "Other" or "None" when the options are not complete.',
    ],
  },
  {
    heading: 'Content',
    rules: [
      `Radio labels use sentence case, per ${CAPITALIZATION_PAGE}.`,
      'Keep labels short and do not truncate them.',
    ],
  },
  {
    heading: 'Choosing between',
    table: {
      columns: ['Use', 'When'],
      rows: [
        ['Radio group', 'Exactly one option from a short list.'],
        ['Checkbox group', 'Several related options, zero or more.'],
        ['Select', 'Exactly one option from a list that is too long for radio buttons.'],
        ['Toggle button group', 'One option that changes a view and applies immediately.'],
      ],
    },
  },
  {
    heading: "Do and don't",
    table: {
      columns: ['Do', "Don't"],
      rows: [
        ['Show every option so people can compare them.', 'Hide three options in a select.'],
        ['Label the group: "Layout".', 'Leave the group without a label.'],
        ['Add "None" when no answer applies.', 'Force a choice that does not apply.'],
      ],
    },
  },
  {
    heading: 'Related',
    rules: [
      'Radio: a single radio and its label.',
      'Checkbox Group: zero or more options.',
      'Select: a longer list.',
      'Toggle Button: a view switch inside a toolbar.',
    ],
  },
];

export const RADIOGROUP_ACCESSIBILITY: GuidelineSection[] = [
  {
    heading: 'Current behavior',
    rules: [
      'MUI RadioGroup has role="radiogroup", and the radios share a name, so the arrow keys move and select and Tab enters and leaves the group.',
    ],
  },
  {
    heading: 'Known issues',
    rules: [
      'The group needs a name. Link a FormLabel to the RadioGroup with aria-labelledby, because nothing does it for you.',
    ],
  },
];
