import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, Divider, FormControlLabel, InputAdornment, Popover, Stack, TextField, Typography, createFilterOptions, useMediaQuery } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import CloseIcon from '@mui/icons-material/Close';
import type { Theme } from '@mui/material/styles';
import type { AutocompleteRenderValueGetItemProps } from '@mui/material/Autocomplete';
import { renderCheckboxOption, renderRadioOption } from '../../components/themed/autocompleteOptions';
import { DemoFrame } from '../DemoFrame';
import { CodeBlock } from '../CodeBlock';
import { PropsPlayground } from '../PropsPlayground';
import type { PropSchema } from '../PropsPlayground';

const topFilms = [
  { label: 'The Shawshank Redemption', year: 1994 },
  { label: 'The Godfather', year: 1972 },
  { label: 'The Dark Knight', year: 2008 },
  { label: 'Pulp Fiction', year: 1994 },
];

const categories = [
  'Electronics',
  'Clothing & apparel',
  'Clothing accessories',
  'Home & garden',
  'Beauty & personal care',
  'Sports & outdoors',
];

// Options that load when the list opens. `loading` shows the loading text, and a spinner replaces the arrow.
function AsyncAutocomplete() {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<string[]>([]);
  const loading = open && options.length === 0;

  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setOptions(categories), 600);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Autocomplete
      size="small"
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      options={options}
      loading={loading}
      sx={{ width: 300 }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Category (async)"
          size="small"
          slotProps={{
            // Keep the htmlInput slot: it carries the ref the Autocomplete needs to find the input.
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              endAdornment: (
                <>
                  {loading ? <CircularProgress color="inherit" size={16} /> : null}
                  {params.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  );
}

interface CreatableOption {
  label: string;
  /** Set on the "Add ..." row, holding what the user typed. */
  inputValue?: string;
}

const creatableFilter = createFilterOptions<CreatableOption>();
const creatableOptions: CreatableOption[] = categories.map((label) => ({ label }));

// A value that is not in the list can be added: an `Add "..."` row appears while typing.
function CreatableAutocomplete() {
  const [value, setValue] = useState<CreatableOption | null>(null);

  return (
    <Autocomplete
      freeSolo
      selectOnFocus
      clearOnBlur
      handleHomeEndKeys
      size="small"
      value={value}
      options={creatableOptions}
      sx={{ width: 300 }}
      onChange={(_event, next) => {
        if (typeof next === 'string') setValue({ label: next });
        else if (next?.inputValue) setValue({ label: next.inputValue });
        else setValue(next);
      }}
      filterOptions={(options, params) => {
        const filtered = creatableFilter(options, params);
        const { inputValue } = params;
        if (inputValue !== '' && !options.some((option) => option.label === inputValue)) {
          filtered.push({ inputValue, label: `Add "${inputValue}"` });
        }
        return filtered;
      }}
      getOptionLabel={(option) => (typeof option === 'string' ? option : (option.inputValue ?? option.label))}
      renderOption={(optionProps, option) => {
        const { key, ...rest } = optionProps;
        return (
          <li key={key} {...rest}>
            {option.label}
          </li>
        );
      }}
      renderInput={(params) => <TextField {...params} label="Category (creatable)" size="small" />}
    />
  );
}

interface WorkArea {
  id: string;
  label: string;
  /** Top-level section, used for the group header. */
  section: string;
  /** Folders between the section and the item, shown under the name so same-named rows can be told apart. */
  path: string[];
}

// Ordered by section: `groupBy` repeats a header when the same group shows up again later in the list.
const workAreas: WorkArea[] = [
  { id: 'wf-enrich-check', label: 'Check: Missing General Information', section: 'Workflow', path: ['Enrichment'] },
  { id: 'team-general', label: 'General', section: 'Team Work Areas', path: [] },
  { id: 'team-pm-missing', label: 'Products Missing General Information', section: 'Team Work Areas', path: ['Product Management'] },
  { id: 'comp-product-general', label: 'General', section: 'Completeness', path: ['Product', 'Incomplete Products'] },
  { id: 'comp-item-general', label: 'General', section: 'Completeness', path: ['Item', 'Incomplete Items'] },
  { id: 'comp-media-general', label: 'General', section: 'Completeness', path: ['Media', 'Incomplete Media'] },
  { id: 'syn-general', label: 'General', section: 'Syndicate', path: [] },
  { id: 'syn-amazon', label: 'Amazon', section: 'Syndicate', path: [] },
  { id: 'orch-missing', label: 'Products Missing General Info', section: 'Orchestrate', path: [] },
];

// Search matches the folders as well as the name, so "media general" finds the Media row.
const workAreaFilter = createFilterOptions<WorkArea>({ stringify: (option) => [option.section, ...option.path, option.label].join(' ') });
const formatWorkAreaLabel = (option: WorkArea) => [option.section, ...option.path, option.label].join(' › ');

// MUI sizing treats numeric 1 as 100%, so use pixel strings for the hidden box.
const visuallyHidden = {
  position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px',
  overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0,
} as const;

function LimitTagsAutocomplete() {
  const isNarrow = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
  const maxLimitTags = isNarrow ? 1 : 2;
  const [value, setValue] = useState<string[]>([categories[0], categories[1], categories[3], categories[5]]);
  const summaryId = useId();
  const extraCount = Math.max(0, value.length - maxLimitTags);

  return (
    <>
      <Autocomplete
        multiple
        disableCloseOnSelect
        size="small"
        value={value}
        onChange={(_event, next) => setValue(next)}
        options={categories}
        sx={{
          width: 320,
          maxWidth: '100%',
          '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap' },
          '& .MuiAutocomplete-inputRoot .MuiAutocomplete-input': { minWidth: { xs: 30, sm: 48 } },
        }}
        // limitTags expands to every chip on focus, which wraps and changes the field height. Rendering the
        // first chips and a "+N" ourselves keeps one line, and the same height, focused or not.
        renderValue={(selected, getItemProps) => (
          <>
            {selected.slice(0, maxLimitTags).map((option, index) => {
              const { key, ...itemProps } = getItemProps({ index });
              return (
                <Chip
                  key={key}
                  size="small"
                  label={option}
                  sx={{ minWidth: 0, '& .MuiChip-label': { pr: 0.5 }, '& .MuiChip-deleteIcon': { ml: 0 } }}
                  {...itemProps}
                />
              );
            })}
            {selected.length > maxLimitTags && (
              <Box component="span" aria-hidden="true" sx={{ flexShrink: 0, px: 0.5, fontSize: 'inherit' }}>
                {`+${selected.length - maxLimitTags}`}
              </Box>
            )}
          </>
        )}
        renderOption={renderCheckboxOption}
        renderInput={(params) => {
          const existingDescribedBy = params.slotProps.htmlInput['aria-describedby'];
          const describedBy = extraCount > 0 ? [existingDescribedBy, summaryId].filter(Boolean).join(' ') : existingDescribedBy;
          return (
            <TextField
              {...params}
              label="Many categories"
              size="small"
              slotProps={{
                ...params.slotProps,
                htmlInput: {
                  ...params.slotProps.htmlInput,
                  'aria-describedby': describedBy,
                },
              }}
            />
          );
        }}
      />
      <Box id={summaryId} component="span" aria-live="polite" sx={visuallyHidden}>
        {extraCount > 0 ? `${extraCount} more selected` : ''}
      </Box>
    </>
  );
}

const filterUsers = ['Sandbox Designer', "Aisling O'Connell", 'David Copeland', 'Marcus Berg'];

// How every multi-select field shows its picks: as many chips as fit in the field, then "+N" for the rest, on
// one line. Each chip still removes its own value. The compact header filter below is the one exception and shows
// text instead. It renders every chip first, measures them in the layout phase (before paint), then keeps the ones
// that fit and leaves room for the "+N" and a little typing space. Without layout (tests) it shows `fallback` chips.
const PLUS_RESERVE = 32;
const INPUT_RESERVE = 30;

function ChipsWithCount<Value>({
  selected,
  getItemProps,
  getLabel,
  fallback,
}: {
  selected: Value[];
  getItemProps: AutocompleteRenderValueGetItemProps<true>;
  getLabel: (value: Value) => string;
  fallback: number;
}) {
  const chipsRef = useRef<HTMLSpanElement>(null);
  const selectionKey = selected.map(getLabel).join('\u0000');
  // The count belongs to the selection it was measured for. A new selection is measured again.
  const [measured, setMeasured] = useState<{ key: string; count: number } | null>(null);
  const count = measured?.key === selectionKey ? measured.count : null;

  // Re-measure when the field changes width.
  useLayoutEffect(() => {
    const root = chipsRef.current?.closest<HTMLElement>('.MuiAutocomplete-inputRoot');
    if (!root || typeof ResizeObserver === 'undefined') return undefined;
    let lastWidth = root.clientWidth;
    const observer = new ResizeObserver(() => {
      if (root.clientWidth !== lastWidth) {
        lastWidth = root.clientWidth;
        setMeasured(null);
      }
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // Measuring reads the DOM, so it has to happen after render and before paint.
  useLayoutEffect(() => {
    if (count !== null) return;
    const root = chipsRef.current?.closest<HTMLElement>('.MuiAutocomplete-inputRoot');
    if (!root || !chipsRef.current) return;
    const style = getComputedStyle(root);
    const content = root.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
    let fits = Math.min(fallback, selected.length);
    if (content > 0) {
      // Each chip has a 3px margin on both sides.
      const widths = Array.from(chipsRef.current.children, (chip) => (chip as HTMLElement).offsetWidth + 6);
      const room = content - INPUT_RESERVE;
      if (widths.reduce((sum, width) => sum + width, 0) <= room) {
        fits = selected.length;
      } else {
        let used = 0;
        fits = 0;
        for (const width of widths) {
          if (used + width + PLUS_RESERVE > room) break;
          used += width;
          fits += 1;
        }
        fits = Math.max(1, fits);
      }
    }
    setMeasured({ key: selectionKey, count: fits });
  }, [count, fallback, selected.length, selectionKey]);

  const shown = count ?? selected.length;
  return (
    <>
      <Box component="span" ref={chipsRef} sx={{ display: 'contents' }}>
        {selected.slice(0, shown).map((option, index) => {
          const { key, ...itemProps } = getItemProps({ index });
          return (
            <Chip
              key={key}
              size="small"
              label={getLabel(option)}
              // While measuring, chips keep their natural width. Afterwards they may shrink and truncate.
              sx={{ minWidth: 0, flexShrink: count === null ? 0 : 1, '& .MuiChip-label': { pr: 0.5 }, '& .MuiChip-deleteIcon': { ml: 0 } }}
              {...itemProps}
            />
          );
        })}
      </Box>
      {count !== null && selected.length > count && (
        <Box
          component="span"
          title={selected.slice(count).map(getLabel).join(', ')}
          aria-label={`${selected.length - count} more selected`}
          sx={{ flexShrink: 0, px: 0.5, fontSize: 'inherit' }}
        >
          {`+${selected.length - count}`}
        </Box>
      )}
    </>
  );
}

function renderChipsWithCount<Value>(getLabel: (value: Value) => string, fallback = 2) {
  return (selected: Value[], getItemProps: AutocompleteRenderValueGetItemProps<true>) => (
    <ChipsWithCount selected={selected} getItemProps={getItemProps} getLabel={getLabel} fallback={fallback} />
  );
}

// Keeps the chips and the "+N" on one line, so the field keeps the same height.
const oneLineChipsSx = { '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap' } } as const;

// What a multi-select filter shows once something is picked: the first selection, then "+N" for the rest.
// The full list is in the tooltip.
function SelectionSummary({ selected }: { selected: string[] }) {
  return (
    <Box component="span" title={selected.join(', ')} sx={{ display: 'inline-flex', gap: 0.5, minWidth: 0, whiteSpace: 'nowrap' }}>
      <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {selected[0]}
      </Box>
      {selected.length > 1 && <span aria-label={`${selected.length - 1} more selected`}>{`+${selected.length - 1}`}</span>}
    </Box>
  );
}

const SELECT_ALL = '__select_all__';

// A filter: nothing selected means no filter. The field summarizes the picks as a count, and the clear icon
// removes the whole filter in one click. `selectAll` adds a tri-state "Select all" row at the top of the list
// (indeterminate when some are picked; clicking it selects all, or clears when any are picked).
function MultiSelectFilterAutocomplete({ selectAll = false, label = 'User' }: { selectAll?: boolean; label?: string }) {
  const [value, setValue] = useState<string[]>([filterUsers[0], filterUsers[1]]);
  const allSelected = value.length === filterUsers.length;

  return (
    <Autocomplete
      multiple
      disableCloseOnSelect
      size="small"
      value={value}
      onChange={(_event, next) => {
        if (next.includes(SELECT_ALL)) {
          setValue(value.length === 0 ? filterUsers : []);
          return;
        }
        setValue(next);
      }}
      options={selectAll ? [SELECT_ALL, ...filterUsers] : filterUsers}
      sx={{ width: 320, maxWidth: '100%', ...oneLineChipsSx }}
      renderValue={renderChipsWithCount<string>((option) => option, 1)}
      renderOption={(optionProps, option, state, ownerState) => {
        if (option !== SELECT_ALL) return renderCheckboxOption(optionProps, option, state, ownerState);
        const { key, ...rest } = optionProps;
        return (
          <li key={key} {...rest} aria-selected={allSelected}>
            <Checkbox size="small" checked={allSelected} indeterminate={value.length > 0 && !allSelected} tabIndex={-1} disableRipple sx={{ pointerEvents: 'none' }} />
            Select all
          </li>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          size="small"
          placeholder={value.length === 0 ? 'All' : undefined}
          // Keeps password managers (1Password, LastPass) from adding their icon inside the field.
          slotProps={{ ...params.slotProps, htmlInput: { ...params.slotProps.htmlInput, 'data-1p-ignore': true, 'data-lpignore': 'true', 'data-form-type': 'other' } }}
        />
      )}
    />
  );
}

const filterTags = ['Spring Campaign', 'Summer Sale', 'Back to School', 'Holiday Gifts', 'Clearance'];

// A compact filter for a page header: no border or floating label, the bold name sits inline before the
// value, and the X clears the filter. The arrow stays so it still reads as a dropdown. The text uses the small
// body size in primary, the value in regular weight. With more than one pick it shows the first and a "+N".
// The field fits its content so the icons sit right after the text.
function InlineFilterAutocomplete() {
  const [value, setValue] = useState<string[]>([filterTags[0], filterTags[1]]);

  return (
    <Autocomplete
      multiple
      disableCloseOnSelect
      size="small"
      options={filterTags}
      value={value}
      onChange={(_event, next) => setValue(next)}
      popupIcon={<ArrowDropDownIcon fontSize="small" />}
      clearIcon={<CloseIcon fontSize="small" />}
      renderValue={(selected) => <SelectionSummary selected={selected} />}
      renderOption={renderCheckboxOption}
      slotProps={{ popper: { placement: 'bottom-start', sx: { '&&': { width: 'auto', minWidth: 220 } } } }}
      sx={{
        width: 'fit-content',
        maxWidth: '100%',
        // The input only receives focus and keys here, so it takes no room beside the value, except for the "All" placeholder.
        '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap', alignItems: 'center', pr: '0 !important', typography: 'body2', color: 'primary.main' },
        '& .MuiAutocomplete-inputRoot .MuiAutocomplete-input': { flexGrow: 0, minWidth: 0, width: value.length === 0 ? '3ch' : 0, p: '0 !important' },
        // "All" is a real value, not a hint, so it reads like the selected text instead of the grey placeholder.
        '& .MuiAutocomplete-inputRoot .MuiAutocomplete-input::placeholder': { color: 'primary.main', opacity: 1 },
        '& .MuiAutocomplete-endAdornment': { position: 'static', top: 'auto', right: 'auto', transform: 'none', display: 'flex', alignItems: 'center', alignSelf: 'center', ml: 0.5, gap: 0.25 },
        '& .MuiAutocomplete-popupIndicator, & .MuiAutocomplete-clearIndicator': { color: 'primary.main', p: 0 },
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          fullWidth={false}
          variant="standard"
          placeholder="All"
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, 'aria-label': 'Tags', 'data-1p-ignore': true, 'data-lpignore': 'true', 'data-form-type': 'other' },
            input: {
              ...params.slotProps.input,
              disableUnderline: true,
              startAdornment: (
                <>
                  <InputAdornment position="start" sx={{ mr: 0.5 }}>
                    <Typography variant="body2" color="primary" sx={{ fontWeight: 'fontWeightBold' }}>
                      Tags:
                    </Typography>
                  </InputAdornment>
                  {params.slotProps.input.startAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  );
}

const filterProjects = [
  '(No linked projects)', 'Cancelled Project Cleanup', 'Missing Product Descriptions', 'Product Image Migration',
  'Spring Collection Launch', 'Summer Catalog Refresh', 'Autumn Pricing Review', 'Winter Assortment Plan',
  'Supplier Onboarding', 'Supplier Data Cleanup', 'Product Taxonomy Update', 'Product Bundles Rollout',
  'Media Library Audit', 'Media Rights Review', 'Marketplace Syndication', 'Marketplace Content Fixes',
  'Localization: German', 'Localization: French', 'Localization: Spanish', 'Localization: Swedish',
];

// A column filter with a long list. People narrow it with search, and "Select all" acts on the rows the
// search leaves, so it is a bulk pick rather than a second way to say "no filter". Clear removes the filter.
function LongListFilter() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [selected, setSelected] = useState<string[]>(['(No linked projects)']);
  const [query, setQuery] = useState('');
  const visible = filterProjects.filter((project) => project.toLowerCase().includes(query.trim().toLowerCase()));
  const allVisible = visible.length > 0 && visible.every((project) => selected.includes(project));
  const someVisible = visible.some((project) => selected.includes(project));

  const toggle = (project: string) =>
    setSelected((current) => (current.includes(project) ? current.filter((item) => item !== project) : [...current, project]));
  const toggleAllVisible = () =>
    setSelected((current) => (allVisible ? current.filter((item) => !visible.includes(item)) : [...new Set([...current, ...visible])]));

  return (
    <>
      <Button color="inherit" endIcon={<ArrowDropDownIcon />} onClick={(event) => setAnchor(event.currentTarget)} aria-haspopup="dialog">
        {`Project: ${selected.length > 0 ? `${selected[0]}${selected.length > 1 ? ` +${selected.length - 1}` : ''}` : 'All'}`}
      </Button>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 320, maxWidth: '100%' } } }}
      >
        <Stack sx={{ p: 1.5 }} spacing={1}>
          <TextField size="small" placeholder="Search..." value={query} onChange={(event) => setQuery(event.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Search projects', 'data-1p-ignore': true, 'data-lpignore': 'true', 'data-form-type': 'other' } }} />
          <FormControlLabel
            label="Select all"
            control={<Checkbox size="small" checked={allVisible} indeterminate={someVisible && !allVisible} disabled={visible.length === 0} onChange={toggleAllVisible} />}
          />
          <Box role="group" aria-label="Projects" sx={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            {visible.map((project) => (
              <FormControlLabel
                key={project}
                label={project}
                control={<Checkbox size="small" checked={selected.includes(project)} onChange={() => toggle(project)} />}
              />
            ))}
            {visible.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                No matches
              </Typography>
            )}
          </Box>
        </Stack>
        <Divider />
        <Box sx={{ p: 0.5 }}>
          <Button size="small" disabled={selected.length === 0} onClick={() => setSelected([])}>
            Clear
          </Button>
        </Box>
      </Popover>
    </>
  );
}

// Same shape as the work areas tree: groups for the top-level sections, and the folder path under each name.
function GroupedWorkAreasAutocomplete() {
  return (
    <Autocomplete
      size="small"
      options={workAreas}
      groupBy={(option) => option.section}
      getOptionKey={(option) => option.id}
      getOptionLabel={formatWorkAreaLabel}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      filterOptions={workAreaFilter}
      defaultValue={workAreas[3]}
      sx={{ width: 440, maxWidth: '100%' }}
      renderOption={({ key, ...optionProps }, option) => (
        <li key={key} {...optionProps} aria-label={formatWorkAreaLabel(option)}>
          {/* Reads as a breadcrumb, parent first and the name last. The folders shrink and truncate; the name never does. */}
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'baseline', minWidth: 0 }}>
            {option.path.length > 0 && (
              <>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ minWidth: 0 }}>
                  {option.path.join(' › ')}
                </Typography>
                <Typography variant="body2" color="text.secondary" aria-hidden sx={{ flexShrink: 0 }}>
                  ›
                </Typography>
              </>
            )}
            <Typography variant="body2" noWrap sx={{ flexShrink: 0 }}>
              {option.label}
            </Typography>
          </Stack>
        </li>
      )}
      renderInput={(params) => <TextField {...params} label="Work areas" size="small" />}
    />
  );
}

export function AutocompleteDemo() {
  const [props, setProps] = useState<Record<string, any>>({
    size: 'small',
    disabled: false,
    multiple: false,
    disableClearable: false,
  });
  const [singleValue, setSingleValue] = useState<(typeof topFilms)[number] | null>(topFilms[0]);
  const [multipleValue, setMultipleValue] = useState<(typeof topFilms)>([topFilms[0], topFilms[2]]);

  const schema: PropSchema[] = [
    {
      name: 'size',
      type: 'select',
      options: ['small', 'medium'],
    },
    {
      name: 'disabled',
      type: 'boolean',
    },
    {
      name: 'multiple',
      type: 'boolean',
    },
    {
      name: 'disableClearable',
      type: 'boolean',
    },
  ];

  const codeExample = `
import { Autocomplete, TextField } from '@mui/material';

// <InflowProvider> only needs to be declared once at your app root - see Guidelines
<Autocomplete
  options={topFilms}
  size={props.size}
  disabled={props.disabled}
  multiple={props.multiple}
  // In multiple mode, keep the list open while picking and show a checkbox on each row (see the example below).
  disableCloseOnSelect={props.multiple}
  // Hides the clear (X) icon and its functionality. Chips in multiple mode can still be removed individually.
  disableClearable={props.disableClearable}
  renderInput={(params) => <TextField {...params} label="Movie" />}
/>`;

  const controlCode = `
import { Autocomplete, TextField } from '@mui/material';
import { renderCheckboxOption, renderRadioOption } from '@inriver/inflow-react';

// Multi-select with a checkbox on each row. Selected values show as chips in the input.
<Autocomplete
  multiple
  disableCloseOnSelect
  options={categories}
  renderOption={renderCheckboxOption}
  renderInput={(params) => <TextField {...params} label="Categories" />}
/>

// Single-select with a radio button on each row, for a choice that needs an explicit "picked" mark.
<Autocomplete
  options={categories}
  renderOption={renderRadioOption}
  renderInput={(params) => <TextField {...params} label="Category" />}
/>`;

  const filterCode = `
<Autocomplete
  multiple
  disableCloseOnSelect
  size="small"
  options={users}
  value={value}
  onChange={(_event, next) => setValue(next)}
  // Nothing selected = no filter, so no "Select all". The field shows the first chips and "+N"; the X clears them all.
  // renderChipsWithCount (from this demo) shows as many chips as fit in the field, then "+N", on one line.
  renderValue={renderChipsWithCount((option) => option, 1)}
  renderOption={renderCheckboxOption}
  renderInput={(params) => <TextField {...params} label="User" placeholder={value.length === 0 ? 'All' : undefined} />}
/>`;

  const inlineCode = `
<Autocomplete
  multiple
  disableCloseOnSelect
  size="small"
  options={tags}
  value={value}
  onChange={(_event, next) => setValue(next)}
  popupIcon={<ArrowDropDownIcon fontSize="small" />}
  clearIcon={<CloseIcon fontSize="small" />}
  // First pick in regular weight, then "+N" when more than one is selected.
  renderValue={(selected) => (
    <span>{selected[0]}{selected.length > 1 && \` +\${selected.length - 1}\`}</span>
  )}
  renderOption={renderCheckboxOption}
  sx={{
    width: 'fit-content', // the icons sit right after the text
    '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap', pr: '0 !important', typography: 'body2', color: 'primary.main' },
    '& .MuiAutocomplete-endAdornment': { position: 'static', display: 'flex', alignItems: 'center' },
    '& .MuiAutocomplete-popupIndicator, & .MuiAutocomplete-clearIndicator': { color: 'primary.main' },
  }}
  renderInput={(params) => (
    <TextField
      {...params}
      fullWidth={false}
      variant="standard"
      placeholder="All"
      slotProps={{
        ...params.slotProps,
        htmlInput: { ...params.slotProps.htmlInput, 'aria-label': 'Tags' },
        input: {
          ...params.slotProps.input,
          disableUnderline: true,
          startAdornment: (
            <>
              <InputAdornment position="start">
                <Typography variant="body2" color="primary" sx={{ fontWeight: 'fontWeightBold' }}>Tags:</Typography>
              </InputAdornment>
              {params.slotProps.input.startAdornment}
            </>
          ),
        },
      }}
    />
  )}
/>

// A field that always needs a value (priority, status): no clear icon.
<Autocomplete disableClearable options={['High', 'Medium', 'Low']} defaultValue="Medium" renderInput={...} />`;

  const moreCode = `
import { useId, useState } from 'react';
import { Autocomplete, Box, Chip, CircularProgress, TextField, Typography, Stack, createFilterOptions, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { renderCheckboxOption } from '@inriver/inflow-react';

// Use pixel strings: MUI sx turns numeric 1 into 100% for width and height.
const visuallyHidden = {
  position: 'absolute', width: '1px', height: '1px', p: 0, m: '-1px',
  overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0,
} as const;

// Limit tags: show the first chips (1 on narrow viewports, 2 otherwise) and a "+N" on one line,
// focused or not. Stock limitTags expands and wraps on focus.
const isNarrow = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
const maxLimitTags = isNarrow ? 1 : 2;
const [value, setValue] = useState<string[]>([categories[0], categories[1], categories[3], categories[5]]);
const summaryId = useId();
const extraCount = Math.max(0, value.length - maxLimitTags);
<>
  <Autocomplete
    multiple
    disableCloseOnSelect
    size="small"
    value={value}
    onChange={(_event, next) => setValue(next)}
    options={categories}
    sx={{
      width: 320,
      maxWidth: '100%',
      '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap' },
      '& .MuiAutocomplete-inputRoot .MuiAutocomplete-input': { minWidth: { xs: 30, sm: 48 } },
    }}
    renderValue={(selected, getItemProps) => (
      <>
        {selected.slice(0, maxLimitTags).map((option, index) => {
          const { key, ...itemProps } = getItemProps({ index });
          return (
            <Chip
              key={key}
              size="small"
              label={option}
              sx={{ minWidth: 0, '& .MuiChip-label': { pr: 0.5 }, '& .MuiChip-deleteIcon': { ml: 0 } }}
              {...itemProps}
            />
          );
        })}
        {selected.length > maxLimitTags && (
          <Box component="span" aria-hidden="true" sx={{ flexShrink: 0, px: 0.5, fontSize: 'inherit' }}>
            {'+' + (selected.length - maxLimitTags)}
          </Box>
        )}
      </>
    )}
    renderOption={renderCheckboxOption}
    renderInput={(params) => {
      const existingDescribedBy = params.slotProps.htmlInput['aria-describedby'];
      const describedBy = extraCount > 0 ? [existingDescribedBy, summaryId].filter(Boolean).join(' ') : existingDescribedBy;
      return (
        <TextField
          {...params}
          label="Many categories"
          size="small"
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, 'aria-describedby': describedBy },
          }}
        />
      );
    }}
  />
  <Box id={summaryId} component="span" aria-live="polite" sx={visuallyHidden}>
    {extraCount > 0 ? extraCount + ' more selected' : ''}
  </Box>
</>

// Loading: set loading while options are fetched; put a spinner in the end adornment.
<Autocomplete
  open={open}
  onOpen={() => setOpen(true)}
  onClose={() => setOpen(false)}
  options={options}
  loading={open && options.length === 0}
  renderInput={(params) => (
    <TextField
      {...params}
      label="Category"
      slotProps={{
        ...params.slotProps,
        input: {
          ...params.slotProps.input,
          endAdornment: (<>{loading ? <CircularProgress color="inherit" size={16} /> : null}{params.slotProps.input.endAdornment}</>),
        },
      }}
    />
  )}
/>

// Disabled options: some entries are shown but cannot be picked.
<Autocomplete options={categories} getOptionDisabled={(option) => unavailable.includes(option)} renderInput={...} />

// Creatable: freeSolo plus an Add "..." row built in filterOptions (see the MUI Autocomplete docs for the full pattern).
<Autocomplete freeSolo selectOnFocus clearOnBlur handleHomeEndKeys filterOptions={addOptionFilter} options={options} renderInput={...} />

// Grouped options with a path (work areas): labels may repeat, IDs and qualified names do not.
interface WorkArea { id: string; section: string; path: string[]; label: string }
const workAreas: WorkArea[] = [
  { id: 'team-general', section: 'Team Work Areas', path: [], label: 'General' },
  { id: 'media-general', section: 'Completeness', path: ['Media', 'Incomplete Media'], label: 'General' },
  { id: 'syn-general', section: 'Syndicate', path: [], label: 'General' },
];
const formatWorkAreaLabel = (option: WorkArea) => [option.section, ...option.path, option.label].join(' › ');
const workAreaFilter = createFilterOptions<WorkArea>({ stringify: (option) => [option.section, ...option.path, option.label].join(' ') });
<Autocomplete
  size="small"
  options={workAreas}
  groupBy={(option) => option.section}
  getOptionKey={(option) => option.id}
  getOptionLabel={formatWorkAreaLabel}
  isOptionEqualToValue={(option, value) => option.id === value.id}
  filterOptions={workAreaFilter}
  sx={{ width: 440, maxWidth: '100%' }}
  renderOption={({ key, ...optionProps }, option) => (
    <li key={key} {...optionProps} aria-label={formatWorkAreaLabel(option)}>
      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'baseline', minWidth: 0 }}>
        {option.path.length > 0 && (
          <>
            <Typography variant="body2" color="text.secondary" noWrap sx={{ minWidth: 0 }}>{option.path.join(' › ')}</Typography>
            <Typography variant="body2" color="text.secondary" aria-hidden sx={{ flexShrink: 0 }}>›</Typography>
          </>
        )}
        <Typography variant="body2" noWrap sx={{ flexShrink: 0 }}>{option.label}</Typography>
      </Stack>
    </li>
  )}
  renderInput={(params) => <TextField {...params} label="Work areas" size="small" />}
/>`;

  return (
    <>
      <DemoFrame title="Autocomplete - Interactive">
        {props.multiple ? (
          <Autocomplete
            multiple
            disableCloseOnSelect
            options={topFilms}
            value={multipleValue}
            disabled={props.disabled}
            disableClearable={props.disableClearable}
            size={props.size}
            sx={{ width: 360, ...oneLineChipsSx }}
            onChange={(_event, newValue) => setMultipleValue(newValue)}
            renderValue={renderChipsWithCount<(typeof topFilms)[number]>((option) => option.label)}
            renderOption={renderCheckboxOption}
            renderInput={(params) => <TextField {...params} label="Movies" size={props.size} />}
          />
        ) : (
          <Autocomplete
            options={topFilms}
            value={singleValue}
            disabled={props.disabled}
            disableClearable={props.disableClearable}
            size={props.size}
            sx={{ width: 360 }}
            onChange={(_event, newValue) => setSingleValue(newValue)}
            renderInput={(params) => <TextField {...params} label="Movie" size={props.size} />}
          />
        )}
      </DemoFrame>

      <PropsPlayground schema={schema} values={props} onChange={setProps} />

      <CodeBlock code={codeExample} language="tsx" />

      <DemoFrame title="All States">
        {/* A grid gives the same gap between columns and rows when the examples wrap, and keeps each field at the top of its cell. */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 3, alignItems: 'start' }}>
          <Autocomplete
            fullWidth
            options={topFilms}
            renderInput={(params) => <TextField {...params} label="Movie" />}
          />
          <Autocomplete
            fullWidth
            size="small"
            options={topFilms}
            renderInput={(params) => <TextField {...params} label="Small" size="small" />}
          />
          <Autocomplete
            fullWidth
            multiple
            disableCloseOnSelect
            options={topFilms}
            defaultValue={[topFilms[1]]}
            sx={oneLineChipsSx}
            renderValue={renderChipsWithCount<(typeof topFilms)[number]>((option) => option.label)}
            renderOption={renderCheckboxOption}
            renderInput={(params) => <TextField {...params} label="Multiple" />}
          />
          <Autocomplete
            fullWidth
            disableClearable
            options={topFilms}
            defaultValue={topFilms[0]}
            renderInput={(params) => <TextField {...params} label="No clear icon" />}
          />
          <Autocomplete
            fullWidth
            disabled
            options={topFilms}
            renderInput={(params) => <TextField {...params} label="Disabled" />}
          />
        </Box>
      </DemoFrame>

      <DemoFrame title="Multi-select with checkboxes">
        <Autocomplete
          multiple
          disableCloseOnSelect
          size="small"
          options={categories}
          defaultValue={[categories[0], categories[3]]}
          sx={{ width: 380, ...oneLineChipsSx }}
          renderValue={renderChipsWithCount<string>((option) => option)}
          renderOption={renderCheckboxOption}
          renderInput={(params) => <TextField {...params} label="Categories" size="small" />}
        />
      </DemoFrame>

      <DemoFrame title="Single-select with radio buttons">
        <Autocomplete
          size="small"
          options={categories}
          defaultValue={categories[0]}
          sx={{ width: 300 }}
          renderOption={renderRadioOption}
          renderInput={(params) => <TextField {...params} label="Category" size="small" />}
        />
      </DemoFrame>

      <CodeBlock code={controlCode} language="tsx" />

      <DemoFrame title="Multi-select filter (select, then clear)">
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
            Use this for filters, on a page or in a table column. Nothing selected means no filter, so by default a
            filter has no &quot;Select all&quot; row: choosing everything and choosing nothing mean the same thing. The
            field shows the first chips and a &quot;+N&quot; for the rest, like every multi-select, the list stays open while people pick, and the clear (X) icon removes
            the whole filter at once.
          </Typography>
          <MultiSelectFilterAutocomplete />
        </Stack>
      </DemoFrame>

      <DemoFrame title="Multi-select filter with Select all">
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
            The same filter with a &quot;Select all&quot; row at the top, for when people often want everything or
            most of it, or when &quot;all&quot; is a real choice that differs from none, such as picking recipients. The
            row is indeterminate when only some are picked. Clicking it selects everything, or clears when any are
            picked. The clear (X) icon still removes the whole filter. In AG Grid set filters, this is the
            default (Select All) row, and the Reset button removes the filter; its Clear button only unticks the
            unapplied checkboxes.
          </Typography>
          <MultiSelectFilterAutocomplete selectAll label="Recipient" />
        </Stack>
      </DemoFrame>

      <CodeBlock code={filterCode} language="tsx" />

      <DemoFrame title="Compact header filter (inline label)">
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
            For smaller filters in a page header. The name sits inline before the value with no border or floating
            label, in primary at the small text size with a bold name, a regular value and small icons placed right after the text, the arrow shows it is a dropdown, and the clear (X) icon appears before the arrow on hover or focus, as in the other dropdowns, and removes the
            filter. Its space is kept so the arrow does not move. With more than one pick it shows the first and a &quot;+N&quot;. Empty reads &quot;All&quot;. Use the bordered field for forms and this one for a row of filters above a
            table.
          </Typography>
          <InlineFilterAutocomplete />
        </Stack>
      </DemoFrame>

      <CodeBlock code={inlineCode} language="tsx" />

      <DemoFrame title="Required choices (no clear)">
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
            Rule: when a field always needs a value, such as priority, status or any either-or choice, set{' '}
            <code>disableClearable</code> so there is no clear (X) icon. Clearing would leave an invalid empty state, and
            people change the value by picking another option. Keep the clear icon for optional fields and for filters
            where empty means &quot;no filter&quot;.
          </Typography>
          <Autocomplete
            disableClearable
            size="small"
            options={['High', 'Medium', 'Low']}
            defaultValue="Medium"
            sx={{ width: 240 }}
            renderInput={(params) => <TextField {...params} label="Priority" size="small" />}
          />
        </Stack>
      </DemoFrame>

      <DemoFrame title="Multi-select filter with a long list (table column)">
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 560 }}>
            For long lists, such as a table column filter, add search at the top. Here &quot;Select all&quot; earns its place:
            it picks every row the search leaves, and it becomes indeterminate when only some are picked.
            Searching &quot;Product&quot; and selecting all picks just those rows. The list scrolls, and the footer
            &quot;Clear&quot; removes the whole filter. The trigger reads the first pick and a &quot;+N&quot;, or &quot;All&quot; when
            nothing is selected. An AG Grid set filter matches this with its search box, the (Select All) row and a
            Reset button.
          </Typography>
          <Box>
            <LongListFilter />
          </Box>
        </Stack>
      </DemoFrame>

      <DemoFrame title="Limit tags">
        <LimitTagsAutocomplete />
      </DemoFrame>

      <DemoFrame title="Loading (async)">
        <AsyncAutocomplete />
      </DemoFrame>

      <DemoFrame title="Disabled options">
        <Autocomplete
          size="small"
          options={categories}
          getOptionDisabled={(option) => option === categories[4] || option === categories[5]}
          sx={{ width: 300 }}
          renderInput={(params) => <TextField {...params} label="Category (some unavailable)" size="small" />}
        />
      </DemoFrame>

      <DemoFrame title="Grouped options with a path (work areas)">
        <GroupedWorkAreasAutocomplete />
      </DemoFrame>

      <DemoFrame title="Creatable (free solo)">
        <CreatableAutocomplete />
      </DemoFrame>

      <CodeBlock code={moreCode} language="tsx" />
    </>
  );
}
