import type { ComponentType } from 'react';
import type { GuidelineSection } from '../GuidelineSections';
import {
  ALERT_ACCESSIBILITY,
  ALERT_GUIDELINES,
  AUTOCOMPLETE_ACCESSIBILITY,
  AUTOCOMPLETE_GUIDELINES,
  BUTTON_ACCESSIBILITY,
  BUTTON_GUIDELINES,
  CHECKBOX_ACCESSIBILITY,
  CHECKBOX_GUIDELINES,
  CHECKBOXGROUP_ACCESSIBILITY,
  CHECKBOXGROUP_GUIDELINES,
  DIALOG_ACCESSIBILITY,
  DIALOG_GUIDELINES,
  MENU_ACCESSIBILITY,
  MENU_GUIDELINES,
  PAGE_HEADER_ACCESSIBILITY,
  PAGE_HEADER_GUIDELINES,
  RADIO_ACCESSIBILITY,
  RADIO_GUIDELINES,
  RADIOGROUP_ACCESSIBILITY,
  RADIOGROUP_GUIDELINES,
  RIGHT_PANEL_ACCESSIBILITY,
  RIGHT_PANEL_GUIDELINES,
  SELECT_ACCESSIBILITY,
  SELECT_GUIDELINES,
  SNACKBAR_ACCESSIBILITY,
  SNACKBAR_GUIDELINES,
  SWITCH_ACCESSIBILITY,
  SWITCH_GUIDELINES,
  TABS_ACCESSIBILITY,
  TABS_GUIDELINES,
  TEXTFIELD_ACCESSIBILITY,
  TEXTFIELD_GUIDELINES,
  TOGGLEBUTTON_ACCESSIBILITY,
  TOGGLEBUTTON_GUIDELINES,
  TOAST_ACCESSIBILITY,
  TOAST_GUIDELINES,
  TOOLTIP_ACCESSIBILITY,
  TOOLTIP_GUIDELINES,
} from '../componentGuidelines';
import * as demos from './index';

export type ComponentMaturityStatus = 'Ready' | 'Beta' | 'Deprecated';

export interface ComponentDocMeta {
  maturityStatus?: ComponentMaturityStatus;
  guidelines?: string[];
  /** Headed guideline sections. When set, the Guidelines section renders these instead of `guidelines`. */
  guidelineSections?: GuidelineSection[];
  /** Headed accessibility sections. When set, the Accessibility section renders these instead of the generic note. */
  accessibilitySections?: GuidelineSection[];
  muiDocsUrl?: string;
}

export interface DemoRegistryEntry {
  component: ComponentType;
  meta?: ComponentDocMeta;
}

const createEntry = (
  component: ComponentType,
  meta?: ComponentDocMeta,
): DemoRegistryEntry => ({ component, meta });

const MUI_DOC_PATHS: Record<string, string> = {
  accordion: 'react-accordion',
  alert: 'react-alert',
  appbar: 'react-app-bar',
  autocomplete: 'react-autocomplete',
  avatar: 'react-avatar',
  badge: 'react-badge',
  bottomnavigation: 'react-bottom-navigation',
  box: 'react-box',
  breadcrumbs: 'react-breadcrumbs',
  button: 'react-button',
  groupedinputs: 'react-button-group',
  card: 'react-card',
  checkbox: 'react-checkbox',
  checkboxgroup: 'react-checkbox',
  chip: 'react-chip',
  circularprogress: 'react-progress',
  container: 'react-container',
  datepicker: 'react-text-field',
  dialog: 'react-dialog',
  divider: 'react-divider',
  drawer: 'react-drawer',
  fab: 'react-floating-action-button',
  formcontrol: 'react-text-field',
  grid: 'react-grid',
  imagelist: 'react-image-list',
  inputadornment: 'react-text-field',
  linearprogress: 'react-progress',
  link: 'react-link',
  list: 'react-list',
  menu: 'react-menu',
  pagination: 'react-pagination',
  paper: 'react-paper',
  radio: 'react-radio-button',
  radiogroup: 'react-radio-button',
  rating: 'react-rating',
  select: 'react-select',
  skeleton: 'react-skeleton',
  slider: 'react-slider',
  snackbar: 'react-snackbar',
  speeddial: 'react-speed-dial',
  stack: 'react-stack',
  stepper: 'react-stepper',
  switch: 'react-switch',
  table: 'react-table',
  tabs: 'react-tabs',
  textfield: 'react-text-field',
  timepicker: 'react-text-field',
  togglebutton: 'react-toggle-button',
  tooltip: 'react-tooltip',
  typography: 'react-typography',
  typographyvariants: 'react-typography',
};

const componentGroups = {
  actions: new Set(['button', 'fab', 'togglebutton']),
  textInputs: new Set(['textfield', 'select', 'autocomplete', 'groupedinputs', 'datepicker', 'timepicker', 'inputadornment']),
  choiceInputs: new Set(['checkbox', 'checkboxgroup', 'radio', 'radiogroup', 'switch', 'slider', 'rating', 'formcontrol']),
  dataDisplay: new Set(['table', 'list', 'card', 'accordion', 'chip', 'badge', 'avatar', 'tooltip', 'imagelist']),
  navigation: new Set(['tabs', 'breadcrumbs', 'menu', 'drawer', 'bottomnavigation', 'pagination', 'stepper', 'speeddial', 'link']),
  feedback: new Set(['alert', 'snackbar', 'dialog', 'skeleton', 'linearprogress', 'circularprogress']),
  layout: new Set(['grid', 'stack', 'container', 'box', 'paper', 'divider', 'appbar']),
  typography: new Set(['typography', 'typographyvariants']),
};

const getDefaultGuidelines = (componentId: string): string[] => {
  if (componentGroups.actions.has(componentId)) {
    return [
      'Keep one action visually primary within the same view.',
      'Prefer short labels that describe the result, capitalized per the Capitalization page.',
      'Group secondary actions nearby instead of adding more emphasis states.',
    ];
  }

  if (componentGroups.textInputs.has(componentId)) {
    return [
      'Use clear labels so people can scan the field before interacting.',
      'Only ask for the minimum input needed to complete the task.',
      'Reserve helper text for format cues or validation guidance.',
    ];
  }

  if (componentGroups.choiceInputs.has(componentId)) {
    return [
      'Match the control to the choice model: single, multiple, or on/off.',
      'Keep labels close to the control and easy to scan.',
      'Default to the safest sensible option when a selection is optional.',
    ];
  }

  if (componentGroups.dataDisplay.has(componentId)) {
    return [
      'Lead with the content people need most often.',
      'Use supporting text and decoration to clarify, not compete with, the primary data.',
      'Keep repeated item structure consistent so scanning stays fast.',
    ];
  }

  if (componentGroups.navigation.has(componentId)) {
    return [
      'Keep labels predictable so people can move without re-reading each option.',
      'Expose the current location or selection clearly.',
      'Avoid overcrowding a single navigation pattern with rarely used destinations.',
    ];
  }

  if (componentGroups.feedback.has(componentId)) {
    return [
      'Use feedback close to the action or content it refers to.',
      'Keep messages concise and focused on what happened or what to do next.',
      'Reserve stronger visual emphasis for urgent or blocking states.',
    ];
  }

  if (componentGroups.layout.has(componentId)) {
    return [
      'Use layout primitives to create hierarchy before adding extra decoration.',
      'Keep spacing decisions consistent so related content feels grouped.',
      'Choose the simplest structure that still supports the content flow.',
    ];
  }

  if (componentGroups.typography.has(componentId)) {
    return [
      'Use type scale to show hierarchy before relying on color or weight alone.',
      'Keep line lengths and spacing comfortable for reading.',
      'Apply decorative variants sparingly so emphasis still feels meaningful.',
    ];
  }

  return [
    'Use this component when it makes the content clearer or easier to act on.',
    'Keep the surrounding layout simple enough that the component stays legible.',
    'Prefer consistent patterns over one-off presentation changes.',
  ];
};

const getDefaultMuiDocsUrl = (componentId: string) => {
  const docPath = MUI_DOC_PATHS[componentId] ?? 'components';
  return `https://mui.com/material-ui/${docPath}/#accessibility`;
};

export const getComponentDocMeta = (
  componentId: string,
  entry?: DemoRegistryEntry,
) => ({
  maturityStatus: entry?.meta?.maturityStatus,
  guidelines: entry?.meta?.guidelines ?? getDefaultGuidelines(componentId),
  guidelineSections: entry?.meta?.guidelineSections,
  accessibilitySections: entry?.meta?.accessibilitySections,
  muiDocsUrl: entry?.meta?.muiDocsUrl ?? getDefaultMuiDocsUrl(componentId),
});

export const demoRegistry: Record<string, DemoRegistryEntry> = {
  button: createEntry(demos.ButtonDemo, { guidelineSections: BUTTON_GUIDELINES, accessibilitySections: BUTTON_ACCESSIBILITY }),
  textfield: createEntry(demos.TextFieldDemo, { guidelineSections: TEXTFIELD_GUIDELINES, accessibilitySections: TEXTFIELD_ACCESSIBILITY }),
  select: createEntry(demos.SelectDemo, { guidelineSections: SELECT_GUIDELINES, accessibilitySections: SELECT_ACCESSIBILITY }),
  checkbox: createEntry(demos.CheckboxDemo, { guidelineSections: CHECKBOX_GUIDELINES, accessibilitySections: CHECKBOX_ACCESSIBILITY }),
  radio: createEntry(demos.RadioDemo, { guidelineSections: RADIO_GUIDELINES, accessibilitySections: RADIO_ACCESSIBILITY }),
  switch: createEntry(demos.SwitchDemo, { guidelineSections: SWITCH_GUIDELINES, accessibilitySections: SWITCH_ACCESSIBILITY }),
  slider: createEntry(demos.SliderDemo),
  typography: createEntry(demos.TypographyDemo),
  chip: createEntry(demos.ChipDemo),
  badge: createEntry(demos.BadgeDemo),
  avatar: createEntry(demos.AvatarDemo),
  tooltip: createEntry(demos.TooltipDemo, { guidelineSections: TOOLTIP_GUIDELINES, accessibilitySections: TOOLTIP_ACCESSIBILITY }),
  table: createEntry(demos.TableDemo, {
    maturityStatus: 'Ready',
    guidelines: [
      'Use themed AG Grid for every single or focused product data table.',
      'Use Table only for compact, read-only summaries embedded in composite surfaces such as chat.',
      'When an embedded summary expands into a focused table, switch to themed AG Grid.',
      'Keep columns, filtering, editing, selection, and modules in the consuming application.',
      'Apply Inflow AG Grid theme parameters and recipes instead of styling AG Grid ad hoc.',
    ],
    muiDocsUrl: 'https://www.ag-grid.com/react-data-grid/accessibility/',
  }),
  tablepagepattern: createEntry(demos.TablePagePatternDemo),
  detailpagepattern: createEntry(demos.DetailPagePatternDemo),
  card: createEntry(demos.CardDemo),
  list: createEntry(demos.ListDemo),
  accordion: createEntry(demos.AccordionDemo),
  alert: createEntry(demos.AlertDemo, { guidelineSections: ALERT_GUIDELINES, accessibilitySections: ALERT_ACCESSIBILITY }),
  linearprogress: createEntry(demos.LinearProgressDemo),
  circularprogress: createEntry(demos.CircularProgressDemo),
  snackbar: createEntry(demos.SnackbarDemo, { guidelineSections: SNACKBAR_GUIDELINES, accessibilitySections: SNACKBAR_ACCESSIBILITY }),
  toast: createEntry(demos.ToastDemo, { maturityStatus: 'Beta', guidelineSections: TOAST_GUIDELINES, accessibilitySections: TOAST_ACCESSIBILITY }),
  dialog: createEntry(demos.DialogDemo, { guidelineSections: DIALOG_GUIDELINES, accessibilitySections: DIALOG_ACCESSIBILITY }),
  skeleton: createEntry(demos.SkeletonDemo),
  tabs: createEntry(demos.TabsDemo, { guidelineSections: TABS_GUIDELINES, accessibilitySections: TABS_ACCESSIBILITY }),
  breadcrumbs: createEntry(demos.BreadcrumbsDemo),
  pagination: createEntry(demos.PaginationDemo),
  stepper: createEntry(demos.StepperDemo, { maturityStatus: 'Ready' }),
  menu: createEntry(demos.MenuDemo, { guidelineSections: MENU_GUIDELINES, accessibilitySections: MENU_ACCESSIBILITY }),
  paper: createEntry(demos.PaperDemo),
  appnav: createEntry(demos.AppNavDemo, { maturityStatus: 'Beta' }),
  chatpanel: createEntry(demos.ChatPanelDemo, { maturityStatus: 'Beta' }),
  filetypeicon: createEntry(demos.ThemedFileTypeIconDemo, { maturityStatus: 'Beta' }),
  pageheader: createEntry(demos.PageHeaderDemo, { maturityStatus: 'Beta', guidelineSections: PAGE_HEADER_GUIDELINES, accessibilitySections: PAGE_HEADER_ACCESSIBILITY }),
  rightpanel: createEntry(demos.RightPanelDemo, { maturityStatus: 'Beta', guidelineSections: RIGHT_PANEL_GUIDELINES, accessibilitySections: RIGHT_PANEL_ACCESSIBILITY }),
  appbar: createEntry(demos.AppBarDemo),
  drawer: createEntry(demos.DrawerDemo),
  container: createEntry(demos.ContainerDemo),
  grid: createEntry(demos.GridDemo),
  stack: createEntry(demos.StackDemo),
  autocomplete: createEntry(demos.AutocompleteDemo, { guidelineSections: AUTOCOMPLETE_GUIDELINES, accessibilitySections: AUTOCOMPLETE_ACCESSIBILITY }),
  rating: createEntry(demos.RatingDemo),
  togglebutton: createEntry(demos.ToggleButtonDemo, { guidelineSections: TOGGLEBUTTON_GUIDELINES, accessibilitySections: TOGGLEBUTTON_ACCESSIBILITY }),
  groupedinputs: createEntry(demos.GroupedInputsDemo),
  formcontrol: createEntry(demos.FormControlDemo),
  inputadornment: createEntry(demos.InputAdornmentDemo),
  divider: createEntry(demos.DividerDemo),
  link: createEntry(demos.LinkDemo),
  imagelist: createEntry(demos.ImageListDemo),
  bottomnavigation: createEntry(demos.BottomNavigationDemo),
  speeddial: createEntry(demos.SpeedDialDemo),
  fab: createEntry(demos.FabDemo),
  datepicker: createEntry(demos.DatePickerDemo),
  timepicker: createEntry(demos.TimePickerDemo),
  radiogroup: createEntry(demos.RadioGroupDemo, { guidelineSections: RADIOGROUP_GUIDELINES, accessibilitySections: RADIOGROUP_ACCESSIBILITY }),
  checkboxgroup: createEntry(demos.CheckboxGroupDemo, { guidelineSections: CHECKBOXGROUP_GUIDELINES, accessibilitySections: CHECKBOXGROUP_ACCESSIBILITY }),
  box: createEntry(demos.BoxDemo),
  typographyvariants: createEntry(demos.TypographyVariantsDemo),
};
