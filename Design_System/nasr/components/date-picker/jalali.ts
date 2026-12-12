import {
  isLeapJalaaliYear,
  isValidJalaaliDate as jalaaliIsValidDate,
  jalaaliMonthLength,
  toGregorian,
  toJalaali,
} from "jalaali-js";

export interface JalaliDateValue {
  year: number;
  month: number;
  day: number;
}

export type JalaliDate = JalaliDateValue;

export interface JalaliDateRange {
  start: JalaliDateValue | null;
  end: JalaliDateValue | null;
}

export interface JalaliMonthYear {
  year: number;
  month: number;
}

export const JALALI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

export const JALALI_WEEKDAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنج‌شنبه",
  "جمعه",
] as const;

export const JALALI_YEAR_WINDOW = 12;

export type JalaliMonthCell =
  { kind: "empty"; key: string } | { kind: "day"; key: string; day: number };

export function copyJalaliDate(date: JalaliDateValue): JalaliDateValue {
  return { year: date.year, month: date.month, day: date.day };
}

export function emptyJalaliRange(): JalaliDateRange {
  return { start: null, end: null };
}

export function copyJalaliRange(range: JalaliDateRange): JalaliDateRange {
  return {
    start: range.start ? copyJalaliDate(range.start) : null,
    end: range.end ? copyJalaliDate(range.end) : null,
  };
}

export function isValidJalaliDate(date: JalaliDateValue): boolean {
  return jalaaliIsValidDate(date.year, date.month, date.day);
}

export function isJalaliLeapYear(year: number): boolean {
  return isLeapJalaaliYear(year);
}

export function jalaliDaysInMonth(year: number, month: number): number {
  return jalaaliMonthLength(year, month);
}

export function jalaliEquals(left: JalaliDateValue, right: JalaliDateValue): boolean {
  return left.year === right.year && left.month === right.month && left.day === right.day;
}

export function jalaliMonthYearEquals(left: JalaliMonthYear, right: JalaliMonthYear): boolean {
  return left.year === right.year && left.month === right.month;
}

export function compareMonthYear(left: JalaliMonthYear, right: JalaliMonthYear): number {
  if (left.year !== right.year) {
    return left.year - right.year;
  }
  return left.month - right.month;
}

export function ensureVisibleMonth(
  view: JalaliMonthYear,
  date: JalaliDateValue,
  dual: boolean,
): JalaliMonthYear {
  const target = { year: date.year, month: date.month };
  if (!dual) {
    return target;
  }

  const secondary = addJalaliMonths({ year: view.year, month: view.month, day: 1 }, 1);
  if (compareMonthYear(target, view) < 0) {
    return target;
  }
  if (compareMonthYear(target, { year: secondary.year, month: secondary.month }) > 0) {
    const previous = addJalaliMonths({ ...target, day: 1 }, -1);
    return { year: previous.year, month: previous.month };
  }
  return view;
}

export function jalaliRangeEquals(left: JalaliDateRange, right: JalaliDateRange): boolean {
  if (left.start === null || right.start === null) {
    if (left.start !== right.start) {
      return false;
    }
  } else if (!jalaliEquals(left.start, right.start)) {
    return false;
  }

  if (left.end === null || right.end === null) {
    return left.end === right.end;
  }

  return jalaliEquals(left.end, right.end);
}

export function compareJalali(left: JalaliDateValue, right: JalaliDateValue): number {
  if (left.year !== right.year) {
    return left.year - right.year;
  }
  if (left.month !== right.month) {
    return left.month - right.month;
  }
  return left.day - right.day;
}

export function jalaliIsBefore(left: JalaliDateValue, right: JalaliDateValue): boolean {
  return compareJalali(left, right) < 0;
}

export function jalaliIsAfter(left: JalaliDateValue, right: JalaliDateValue): boolean {
  return compareJalali(left, right) > 0;
}

export function jalaliIsBetweenExclusive(
  date: JalaliDateValue,
  start: JalaliDateValue,
  end: JalaliDateValue,
): boolean {
  return jalaliIsAfter(date, start) && jalaliIsBefore(date, end);
}

export function jalaliIsBetweenInclusive(
  date: JalaliDateValue,
  start: JalaliDateValue,
  end: JalaliDateValue,
): boolean {
  return compareJalali(date, start) >= 0 && compareJalali(date, end) <= 0;
}

export function normalizeJalaliRange(
  first: JalaliDateValue,
  second: JalaliDateValue,
): { start: JalaliDateValue; end: JalaliDateValue } {
  if (compareJalali(first, second) <= 0) {
    return { start: copyJalaliDate(first), end: copyJalaliDate(second) };
  }
  return { start: copyJalaliDate(second), end: copyJalaliDate(first) };
}

export function jalaliToday(): JalaliDateValue {
  const now = new Date();
  const converted = toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  return {
    year: converted.jy,
    month: converted.jm,
    day: converted.jd,
  };
}

export function jalaliStartOfMonth(date: JalaliMonthYear): JalaliDateValue {
  return { year: date.year, month: date.month, day: 1 };
}

export function addJalaliMonths(date: JalaliDateValue, delta: number): JalaliDateValue {
  const absolute = date.year * 12 + (date.month - 1) + delta;
  const year = Math.floor(absolute / 12);
  const month = (absolute % 12) + 1;
  const lastDay = jalaliDaysInMonth(year, month);
  return {
    year,
    month,
    day: Math.min(date.day, lastDay),
  };
}

export function addJalaliYears(date: JalaliDateValue, delta: number): JalaliDateValue {
  const year = date.year + delta;
  const lastDay = jalaliDaysInMonth(year, date.month);
  return {
    year,
    month: date.month,
    day: Math.min(date.day, lastDay),
  };
}

export function addJalaliDays(date: JalaliDateValue, delta: number): JalaliDateValue {
  const gregorian = toGregorian(date.year, date.month, date.day);
  const utc = new Date(Date.UTC(gregorian.gy, gregorian.gm - 1, gregorian.gd));
  utc.setUTCDate(utc.getUTCDate() + delta);
  const converted = toJalaali(utc.getUTCFullYear(), utc.getUTCMonth() + 1, utc.getUTCDate());
  return {
    year: converted.jy,
    month: converted.jm,
    day: converted.jd,
  };
}

export function jalaliMonthCells(year: number, month: number): JalaliMonthCell[] {
  const length = jalaliDaysInMonth(year, month);
  const gregorian = toGregorian(year, month, 1);
  const weekday = new Date(Date.UTC(gregorian.gy, gregorian.gm - 1, gregorian.gd)).getUTCDay();
  const leading = (weekday + 1) % 7;
  const cells: JalaliMonthCell[] = [];

  for (let index = 0; index < leading; index += 1) {
    cells.push({
      kind: "empty",
      key: `empty-start-${String(year)}-${String(month)}-${String(index)}`,
    });
  }
  for (let day = 1; day <= length; day += 1) {
    cells.push({
      kind: "day",
      key: jalaliDateKey({ year, month, day }),
      day,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({
      kind: "empty",
      key: `empty-end-${String(year)}-${String(month)}-${String(cells.length)}`,
    });
  }
  return cells;
}

export function chunkJalaliWeeks(cells: readonly JalaliMonthCell[], size = 7): JalaliMonthCell[][] {
  const weeks: JalaliMonthCell[][] = [];
  for (let index = 0; index < cells.length; index += size) {
    weeks.push(cells.slice(index, index + size));
  }
  return weeks;
}

export function jalaliWeekInRangeColumns(
  week: readonly JalaliMonthCell[],
  year: number,
  month: number,
  isInRange: (date: JalaliDateValue) => boolean,
  rangeStart?: JalaliDateValue | null,
  rangeEnd?: JalaliDateValue | null,
): {
  start: number;
  end: number;
  fromRangeStart: boolean;
  fromRangeEnd: boolean;
} | null {
  let start = -1;
  let end = -1;

  week.forEach((cell, index) => {
    if (cell.kind !== "day") {
      return;
    }
    if (!isInRange({ year, month, day: cell.day })) {
      return;
    }
    if (start < 0) {
      start = index;
    }
    end = index;
  });

  if (start < 0) {
    return null;
  }

  const startCell = week[start];
  const endCell = week[end];
  const startDate = startCell?.kind === "day" ? { year, month, day: startCell.day } : null;
  const endDate = endCell?.kind === "day" ? { year, month, day: endCell.day } : null;

  return {
    start: start + 1,
    end: end + 2,
    fromRangeStart: Boolean(startDate && rangeStart && jalaliEquals(startDate, rangeStart)),
    fromRangeEnd: Boolean(endDate && rangeEnd && jalaliEquals(endDate, rangeEnd)),
  };
}

export function jalaliYearWindow(endYear: number): number[] {
  const years: number[] = [];
  const startYear = endYear - (JALALI_YEAR_WINDOW - 1);
  for (let year = startYear; year <= endYear; year += 1) {
    years.push(year);
  }
  return years;
}

export function jalaliDateKey(date: JalaliDateValue): string {
  return `${String(date.year)}-${String(date.month)}-${String(date.day)}`;
}

export function parseJalaliDateKey(key: string): JalaliDateValue | null {
  const [yearText, monthText, dayText] = key.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  const date = { year, month, day };
  return isValidJalaliDate(date) ? date : null;
}

export function toFaDigits(value: number): string {
  return value.toLocaleString("fa-IR", { useGrouping: false });
}

export function jalaliMonthName(month: number): string | undefined {
  return JALALI_MONTHS[month - 1];
}

export function formatJalaliDate(date: JalaliDateValue): string {
  const monthName = jalaliMonthName(date.month);
  if (!monthName) {
    return `${toFaDigits(date.day)} ${toFaDigits(date.year)}`;
  }
  return `${toFaDigits(date.day)} ${monthName} ${toFaDigits(date.year)}`;
}

export function formatJalaliMonthTitle(year: number, month: number): string {
  const monthName = jalaliMonthName(month);
  if (!monthName) {
    return toFaDigits(year);
  }
  return `${monthName} ${toFaDigits(year)}`;
}

export function formatJalaliRange(range: JalaliDateRange): string {
  if (range.start && range.end) {
    if (jalaliEquals(range.start, range.end)) {
      return formatJalaliDate(range.start);
    }

    const startText = formatJalaliDate(range.start);
    const endMonth = jalaliMonthName(range.end.month);
    if (!endMonth) {
      return `${startText} تا ${formatJalaliDate(range.end)}`;
    }

    if (range.start.year === range.end.year) {
      return `${startText} تا ${toFaDigits(range.end.day)} ${endMonth}`;
    }

    return `${startText} تا ${formatJalaliDate(range.end)}`;
  }

  if (range.start) {
    return formatJalaliDate(range.start);
  }
  if (range.end) {
    return formatJalaliDate(range.end);
  }
  return "";
}

export type DatePickerSinglePreset = "custom" | "yesterday" | "tomorrow" | "next-week";

export type DatePickerRangePreset = "custom" | "one-day" | "two-days" | "one-week" | "one-month";

export const DATE_PICKER_SINGLE_PRESETS: readonly DatePickerSinglePreset[] = [
  "custom",
  "yesterday",
  "tomorrow",
  "next-week",
];

export const DATE_PICKER_RANGE_PRESETS: readonly DatePickerRangePreset[] = [
  "custom",
  "one-day",
  "two-days",
  "one-week",
  "one-month",
];

export const DEFAULT_SINGLE_PRESET_LABELS: Record<DatePickerSinglePreset, string> = {
  custom: "سفارشی",
  yesterday: "دیروز",
  tomorrow: "فردا",
  "next-week": "هفته بعد",
};

export const DEFAULT_RANGE_PRESET_LABELS: Record<DatePickerRangePreset, string> = {
  custom: "سفارشی",
  "one-day": "یک روز",
  "two-days": "دو روز",
  "one-week": "یک هفته",
  "one-month": "یک ماه",
};

export function jalaliSinglePresetDate(
  preset: DatePickerSinglePreset,
  today: JalaliDateValue = jalaliToday(),
): JalaliDateValue | null {
  if (preset === "yesterday") {
    return addJalaliDays(today, -1);
  }
  if (preset === "tomorrow") {
    return addJalaliDays(today, 1);
  }
  if (preset === "next-week") {
    return addJalaliDays(today, 7);
  }
  return null;
}

export function jalaliRangePresetValue(
  preset: DatePickerRangePreset,
  today: JalaliDateValue = jalaliToday(),
): JalaliDateRange | null {
  if (preset === "one-day") {
    return { start: copyJalaliDate(today), end: copyJalaliDate(today) };
  }
  if (preset === "two-days") {
    return {
      start: copyJalaliDate(today),
      end: addJalaliDays(today, 1),
    };
  }
  if (preset === "one-week") {
    return {
      start: copyJalaliDate(today),
      end: addJalaliDays(today, 6),
    };
  }
  if (preset === "one-month") {
    return {
      start: copyJalaliDate(today),
      end: addJalaliMonths(today, 1),
    };
  }
  return null;
}

export function matchSinglePreset(
  date: JalaliDateValue,
  today: JalaliDateValue = jalaliToday(),
): DatePickerSinglePreset {
  if (jalaliEquals(date, addJalaliDays(today, -1))) {
    return "yesterday";
  }
  if (jalaliEquals(date, addJalaliDays(today, 1))) {
    return "tomorrow";
  }
  if (jalaliEquals(date, addJalaliDays(today, 7))) {
    return "next-week";
  }
  return "custom";
}

export function matchRangePreset(
  range: JalaliDateRange,
  today: JalaliDateValue = jalaliToday(),
): DatePickerRangePreset {
  if (!range.start || !range.end) {
    return "custom";
  }

  for (const preset of DATE_PICKER_RANGE_PRESETS) {
    if (preset === "custom") {
      continue;
    }
    const computed = jalaliRangePresetValue(preset, today);
    if (computed && jalaliRangeEquals(range, computed)) {
      return preset;
    }
  }

  return "custom";
}

export function nextRangeDraft(
  current: JalaliDateRange,
  clicked: JalaliDateValue,
): JalaliDateRange {
  if (!current.start || current.end) {
    return { start: copyJalaliDate(clicked), end: null };
  }
  return normalizeJalaliRange(current.start, clicked);
}
