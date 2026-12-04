import { useEffect, useId, useState } from 'react';
import { Autocomplete, Box, Chip, CircularProgress, Stack, TextField, Typography, createFilterOptions, useMediaQuery } from '@mui/material';
import type { Theme } from '@mui/material/styles';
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
            sx={{ width: 360 }}
            onChange={(_event, newValue) => setMultipleValue(newValue)}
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
          sx={{ width: 380 }}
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
