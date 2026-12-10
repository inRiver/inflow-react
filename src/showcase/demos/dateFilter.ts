import dayjs from 'dayjs';

export type DateFilterOperator = 'inRange' | 'equals';

/** Dates are ISO `YYYY-MM-DD` strings, the same shape as AG Grid's date filter model. */
export interface DateFilterModel {
  operator: DateFilterOperator;
  from: string | null;
  /** Only used by `inRange`. */
  to: string | null;
}

// Add an entry here to offer another operator. The popup shows one input for any operator that is not `inRange`.
export const DATE_FILTER_OPERATORS: { value: DateFilterOperator; label: string }[] = [
  { value: 'inRange', label: 'Between' },
  { value: 'equals', label: 'On date' },
];

export const ISO = 'YYYY-MM-DD';

/** True when a cell value passes the filter. Compares by calendar day, includes both ends, and never matches an empty cell. */
export function matchesDateFilter(model: DateFilterModel | null, cellValue: string | Date | null | undefined): boolean {
  if (!model) return true;
  if (cellValue === null || cellValue === undefined || cellValue === '') return false;
  const cell = dayjs(cellValue);
  if (!cell.isValid() || !model.from) return false;
  if (model.operator === 'equals') return cell.isSame(model.from, 'day');
  if (!model.to) return false;
  return !cell.isBefore(model.from, 'day') && !cell.isAfter(model.to, 'day');
}

/** The text a floating filter shows: "Jan 1 – Feb 28" or "Jan 1". Empty when the filter is not active. The year only shows for dates outside this year. */
export function formatDateFilter(model: DateFilterModel | null): string {
  if (!model?.from) return '';
  const thisYear = dayjs().year();
  const show = (iso: string) => dayjs(iso).format(dayjs(iso).year() === thisYear ? 'MMM D' : 'MMM D, YYYY');
  if (model.operator === 'inRange' && model.to) return `${show(model.from)} – ${show(model.to)}`;
  return model.operator === 'inRange' ? '' : show(model.from);
}
