"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
} from "react";

import { Button } from "../button";
import { Chip } from "../chip";
import {
  Calendar,
  CalendarChooserHeader,
  CalendarFooter,
  CalendarGrid,
  CalendarHeader,
  CalendarPresets,
  CalendarWeekdays,
} from "./calendar";
import { CalendarDay, CalendarMonth } from "./calendar-cells";
import { DatePickerTrigger } from "./date-picker-trigger";
import styles from "./date-picker.module.css";
import {
  addJalaliDays,
  addJalaliMonths,
  copyJalaliDate,
  copyJalaliRange,
  DATE_PICKER_RANGE_PRESETS,
  DATE_PICKER_SINGLE_PRESETS,
  DEFAULT_RANGE_PRESET_LABELS,
  DEFAULT_SINGLE_PRESET_LABELS,
  emptyJalaliRange,
  ensureVisibleMonth,
  formatJalaliDate,
  formatJalaliMonthTitle,
  formatJalaliRange,
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  jalaliDateKey,
  chunkJalaliWeeks,
  jalaliDaysInMonth,
  jalaliEquals,
  jalaliIsBetweenInclusive,
  jalaliMonthCells,
  jalaliWeekInRangeColumns,
  jalaliRangePresetValue,
  jalaliSinglePresetDate,
  jalaliToday,
  jalaliYearWindow,
  matchRangePreset,
  matchSinglePreset,
  nextRangeDraft,
  toFaDigits,
  type DatePickerRangePreset,
  type DatePickerSinglePreset,
  type JalaliDate,
  type JalaliDateRange,
  type JalaliDateValue,
  type JalaliMonthYear,
} from "./jalali";

export type {
  DatePickerRangePreset,
  DatePickerSinglePreset,
  JalaliDate,
  JalaliDateRange,
  JalaliDateValue,
};

export type DatePickerPreset = DatePickerSinglePreset;

export type DatePickerScreen = "desktop" | "mobile";
export type DatePickerSurface = "day" | "month" | "year";

interface DatePickerSharedProps {
  placeholder?: string;
  size?: "small" | "medium" | "large";
  screen?: DatePickerScreen;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  confirmLabel?: string;
  backLabel?: string;
  monthChooserTitle?: string;
  yearChooserTitle?: string;
  dialogLabel?: string;
  previousMonthLabel?: string;
  nextMonthLabel?: string;
  singlePresetLabels?: Partial<Record<DatePickerSinglePreset, string>>;
  rangePresetLabels?: Partial<Record<DatePickerRangePreset, string>>;
  disabled?: boolean;
  className?: string;
}

export type SingleDatePickerProps = DatePickerSharedProps & {
  selectionMode?: "single";
  value?: JalaliDateValue | null;
  defaultValue?: JalaliDateValue | null;
  onChange?: (value: JalaliDateValue) => void;
};

export type RangeDatePickerProps = DatePickerSharedProps & {
  selectionMode: "range";
  value?: JalaliDateRange;
  defaultValue?: JalaliDateRange;
  onChange?: (value: JalaliDateRange) => void;
};

export type DatePickerProps = SingleDatePickerProps | RangeDatePickerProps;

export function DatePicker(props: DatePickerProps): ReactElement {
  if (props.selectionMode === "range") {
    return <RangeDatePicker {...props} />;
  }
  return <SingleDatePicker {...props} />;
}

function SingleDatePicker({
  value,
  defaultValue = null,
  onChange,
  placeholder = "تاریخ را انتخاب کنید",
  size = "small",
  screen = "desktop",
  open,
  defaultOpen = false,
  onOpenChange,
  confirmLabel = "ثبت",
  backLabel = "بازگشت",
  monthChooserTitle = "ماه مورد نظر را انتخاب کنید",
  yearChooserTitle = "سال مورد نظر را انتخاب کنید",
  dialogLabel = "تقویم جلالی",
  previousMonthLabel = "ماه قبل",
  nextMonthLabel = "ماه بعد",
  singlePresetLabels,
  disabled = false,
  className,
}: SingleDatePickerProps) {
  const today = jalaliToday();
  const [uncontrolledValue, setUncontrolledValue] = useState<JalaliDateValue | null>(defaultValue);
  const committed = value !== undefined ? value : uncontrolledValue;
  const initial = committed ?? today;

  function commit(next: JalaliDateValue) {
    if (value === undefined) {
      setUncontrolledValue(copyJalaliDate(next));
    }
    onChange?.(copyJalaliDate(next));
  }

  return (
    <DatePickerFrame
      selectionMode="single"
      committedLabel={committed ? formatJalaliDate(committed) : placeholder}
      initialDate={initial}
      committedRange={null}
      screen={screen}
      size={size}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      confirmLabel={confirmLabel}
      backLabel={backLabel}
      monthChooserTitle={monthChooserTitle}
      yearChooserTitle={yearChooserTitle}
      dialogLabel={dialogLabel}
      previousMonthLabel={previousMonthLabel}
      nextMonthLabel={nextMonthLabel}
      singlePresetLabels={singlePresetLabels}
      disabled={disabled}
      className={className}
      onConfirmSingle={commit}
    />
  );
}

function RangeDatePicker({
  value,
  defaultValue,
  onChange,
  placeholder = "تاریخ را انتخاب کنید",
  size = "small",
  screen = "desktop",
  open,
  defaultOpen = false,
  onOpenChange,
  confirmLabel = "ثبت",
  backLabel = "بازگشت",
  monthChooserTitle = "ماه مورد نظر را انتخاب کنید",
  yearChooserTitle = "سال مورد نظر را انتخاب کنید",
  dialogLabel = "تقویم جلالی",
  previousMonthLabel = "ماه قبل",
  nextMonthLabel = "ماه بعد",
  rangePresetLabels,
  disabled = false,
  className,
}: RangeDatePickerProps) {
  const today = jalaliToday();
  const [uncontrolledValue, setUncontrolledValue] = useState<JalaliDateRange>(() =>
    copyJalaliRange(defaultValue ?? emptyJalaliRange()),
  );
  const committed = value ?? uncontrolledValue;
  const initial = committed.start ?? committed.end ?? today;

  function commit(next: JalaliDateRange) {
    const copied = copyJalaliRange(next);
    if (value === undefined) {
      setUncontrolledValue(copied);
    }
    onChange?.(copied);
  }

  const triggerLabel = formatJalaliRange(committed) || placeholder;

  return (
    <DatePickerFrame
      selectionMode="range"
      committedLabel={triggerLabel}
      initialDate={initial}
      committedRange={committed}
      screen={screen}
      size={size}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      confirmLabel={confirmLabel}
      backLabel={backLabel}
      monthChooserTitle={monthChooserTitle}
      yearChooserTitle={yearChooserTitle}
      dialogLabel={dialogLabel}
      previousMonthLabel={previousMonthLabel}
      nextMonthLabel={nextMonthLabel}
      rangePresetLabels={rangePresetLabels}
      disabled={disabled}
      className={className}
      onConfirmRange={commit}
    />
  );
}

interface DatePickerFrameProps {
  selectionMode: "single" | "range";
  committedLabel: string;
  initialDate: JalaliDateValue;
  committedRange: JalaliDateRange | null;
  screen: DatePickerScreen;
  size: "small" | "medium" | "large";
  open?: boolean | undefined;
  defaultOpen: boolean;
  onOpenChange?: ((open: boolean) => void) | undefined;
  confirmLabel: string;
  backLabel: string;
  monthChooserTitle: string;
  yearChooserTitle: string;
  dialogLabel: string;
  previousMonthLabel: string;
  nextMonthLabel: string;
  singlePresetLabels?: Partial<Record<DatePickerSinglePreset, string>> | undefined;
  rangePresetLabels?: Partial<Record<DatePickerRangePreset, string>> | undefined;
  disabled: boolean;
  className?: string | undefined;
  onConfirmSingle?: ((value: JalaliDateValue) => void) | undefined;
  onConfirmRange?: ((value: JalaliDateRange) => void) | undefined;
}

function DatePickerFrame({
  selectionMode,
  committedLabel,
  initialDate,
  committedRange,
  screen,
  size,
  open,
  defaultOpen,
  onOpenChange,
  confirmLabel,
  backLabel,
  monthChooserTitle,
  yearChooserTitle,
  dialogLabel,
  previousMonthLabel,
  nextMonthLabel,
  singlePresetLabels,
  rangePresetLabels,
  disabled,
  className,
  onConfirmSingle,
  onConfirmRange,
}: DatePickerFrameProps) {
  const isRange = selectionMode === "range";
  const dualMonths = isRange && screen === "desktop";
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<string | null>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [draftDate, setDraftDate] = useState<JalaliDateValue>(initialDate);
  const [draftRange, setDraftRange] = useState<JalaliDateRange>(() =>
    copyJalaliRange(committedRange ?? emptyJalaliRange()),
  );
  const [view, setView] = useState<JalaliMonthYear>({
    year: initialDate.year,
    month: initialDate.month,
  });
  const [surface, setSurface] = useState<DatePickerSurface>("day");
  const [focusDate, setFocusDate] = useState<JalaliDateValue>(initialDate);
  const isOpen = open ?? uncontrolledOpen;
  const today = jalaliToday();
  const classNames = className ? `${styles.picker ?? ""} ${className}` : styles.picker;
  const nextView = addJalaliMonths({ year: view.year, month: view.month, day: 1 }, 1);
  const visibleMonths: JalaliMonthYear[] = dualMonths
    ? [view, { year: nextView.year, month: nextView.month }]
    : [view];

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );

  function syncFromCommitted() {
    if (isRange) {
      const range = copyJalaliRange(committedRange ?? emptyJalaliRange());
      const nextDate = range.start ?? range.end ?? jalaliToday();
      setDraftRange(range);
      setDraftDate(nextDate);
      setView({ year: nextDate.year, month: nextDate.month });
      setFocusDate(nextDate);
      pendingFocusRef.current = jalaliDateKey(nextDate);
    } else {
      const nextDate = copyJalaliDate(initialDate);
      setDraftDate(nextDate);
      setView({ year: nextDate.year, month: nextDate.month });
      setFocusDate(nextDate);
      pendingFocusRef.current = jalaliDateKey(nextDate);
    }
    setSurface("day");
  }

  function toggle() {
    if (disabled) {
      return;
    }
    if (!isOpen) {
      syncFromCommitted();
    }
    setOpen(!isOpen);
  }

  function focusTrigger() {
    rootRef.current?.querySelector<HTMLButtonElement>(`.${styles.trigger ?? ""}`)?.focus();
  }

  function closeAndRestoreFocus() {
    setOpen(false);
    focusTrigger();
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function onDocumentKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }
      event.preventDefault();
      setOpen(false);
      rootRef.current?.querySelector<HTMLButtonElement>(`.${styles.trigger ?? ""}`)?.focus();
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onDocumentKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onDocumentKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, setOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (surface === "day" && pendingFocusRef.current) {
      const focusKey = pendingFocusRef.current;
      const node = rootRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focusKey}"]`);
      node?.focus();
      pendingFocusRef.current = null;
      return;
    }

    if (surface === "month" || surface === "year") {
      rootRef.current
        ?.querySelector<HTMLButtonElement>(`[data-calendar-month][data-selected="true"]`)
        ?.focus();
    }
  }, [isOpen, view, surface, focusDate]);

  function shiftView(delta: number) {
    setView((current) => {
      const next = addJalaliMonths({ year: current.year, month: current.month, day: 1 }, delta);
      return { year: next.year, month: next.month };
    });
    setFocusDate((current) => {
      const next = addJalaliMonths(current, delta);
      pendingFocusRef.current = jalaliDateKey(next);
      return next;
    });
  }

  function moveFocusTo(next: JalaliDateValue) {
    const nextView = ensureVisibleMonth(view, next, dualMonths);
    setView(nextView);
    setFocusDate(next);
    pendingFocusRef.current = jalaliDateKey(next);
  }

  function selectDay(next: JalaliDateValue) {
    setFocusDate(next);
    pendingFocusRef.current = jalaliDateKey(next);
    if (isRange) {
      setDraftRange((current) => nextRangeDraft(current, next));
      setDraftDate(next);
      return;
    }
    setDraftDate(copyJalaliDate(next));
  }

  function confirm() {
    if (isRange) {
      onConfirmRange?.(copyJalaliRange(draftRange));
    } else {
      onConfirmSingle?.(copyJalaliDate(draftDate));
    }
    closeAndRestoreFocus();
  }

  function applySinglePreset(preset: DatePickerSinglePreset) {
    const next = jalaliSinglePresetDate(preset, today);
    if (!next) {
      setSurface("day");
      return;
    }
    setDraftDate(next);
    setView({ year: next.year, month: next.month });
    setFocusDate(next);
    pendingFocusRef.current = jalaliDateKey(next);
    setSurface("day");
  }

  function applyMobileRangeChip(preset: DatePickerSinglePreset) {
    const next = jalaliSinglePresetDate(preset, today);
    if (!next) {
      setSurface("day");
      return;
    }
    const copied = copyJalaliDate(next);
    setDraftRange({ start: copied, end: copyJalaliDate(next) });
    setDraftDate(copied);
    setView({ year: copied.year, month: copied.month });
    setFocusDate(copied);
    pendingFocusRef.current = jalaliDateKey(copied);
    setSurface("day");
  }

  function applyRangePreset(preset: DatePickerRangePreset) {
    const next = jalaliRangePresetValue(preset, today);
    if (!next?.start) {
      setSurface("day");
      return;
    }
    setDraftRange(next);
    setDraftDate(next.start);
    setView({ year: next.start.year, month: next.start.month });
    setFocusDate(next.start);
    pendingFocusRef.current = jalaliDateKey(next.start);
    setSurface("day");
  }

  function dayTone(date: JalaliDateValue) {
    if (isRange) {
      if (
        (draftRange.start && jalaliEquals(draftRange.start, date)) ||
        (draftRange.end && jalaliEquals(draftRange.end, date))
      ) {
        return "selected" as const;
      }
    } else if (jalaliEquals(draftDate, date)) {
      return "selected" as const;
    }
    if (jalaliEquals(today, date)) {
      return "today" as const;
    }
    return "default" as const;
  }

  function dayInRange(date: JalaliDateValue) {
    if (!isRange || !draftRange.start || !draftRange.end) {
      return false;
    }
    if (jalaliEquals(draftRange.start, draftRange.end)) {
      return false;
    }
    return jalaliIsBetweenInclusive(date, draftRange.start, draftRange.end);
  }

  function handleDayKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: JalaliDateValue) {
    const keys = [
      "ArrowRight",
      "ArrowLeft",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
      "PageUp",
      "PageDown",
    ];
    if (!keys.includes(event.key)) {
      return;
    }

    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next = date;

    if (event.key === "ArrowRight") {
      next = addJalaliDays(date, rtl ? -1 : 1);
    } else if (event.key === "ArrowLeft") {
      next = addJalaliDays(date, rtl ? 1 : -1);
    } else if (event.key === "ArrowDown") {
      next = addJalaliDays(date, 7);
    } else if (event.key === "ArrowUp") {
      next = addJalaliDays(date, -7);
    } else if (event.key === "Home") {
      next = { year: date.year, month: date.month, day: 1 };
    } else if (event.key === "End") {
      next = {
        year: date.year,
        month: date.month,
        day: jalaliDaysInMonth(date.year, date.month),
      };
    } else if (event.key === "PageUp") {
      next = addJalaliMonths(date, -1);
    } else if (event.key === "PageDown") {
      next = addJalaliMonths(date, 1);
    }

    moveFocusTo(next);
  }

  function handleChooserKeyDown(event: KeyboardEvent<HTMLDivElement>, columns: number) {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) {
      return;
    }

    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    if (buttons.length === 0) {
      return;
    }

    const index = buttons.findIndex((button) => button === document.activeElement);
    if (index < 0) {
      return;
    }

    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const deltaRight = rtl ? -1 : 1;
    let next = index;

    if (event.key === "ArrowRight") {
      next = index + deltaRight;
    } else if (event.key === "ArrowLeft") {
      next = index - deltaRight;
    } else if (event.key === "ArrowDown") {
      next = index + columns;
    } else if (event.key === "ArrowUp") {
      next = index - columns;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = buttons.length - 1;
    }

    next = Math.max(0, Math.min(buttons.length - 1, next));
    if (next !== index) {
      event.preventDefault();
      buttons[next]?.focus();
    }
  }

  const singlePreset = matchSinglePreset(draftDate, today);
  const rangePreset = matchRangePreset(draftRange, today);
  const mobileRangePreset: DatePickerSinglePreset =
    draftRange.start && draftRange.end && jalaliEquals(draftRange.start, draftRange.end)
      ? matchSinglePreset(draftRange.start, today)
      : "custom";
  const footerLabel = isRange ? formatJalaliRange(draftRange) : formatJalaliDate(draftDate);
  const calendarMode = dualMonths && surface === "day" ? "period" : "day";
  const years = jalaliYearWindow(view.year);

  return (
    <div ref={rootRef} className={classNames} data-screen={screen} dir="rtl" lang="fa">
      <DatePickerTrigger
        size={size}
        screen={screen}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls={panelId}
        onClick={toggle}
      >
        {committedLabel}
      </DatePickerTrigger>
      <div
        id={panelId}
        role="dialog"
        aria-label={dialogLabel}
        className={styles.panel}
        hidden={!isOpen}
      >
        <Calendar screen={screen} mode={calendarMode} surface={surface}>
          {surface === "day" ? (
            <>
              <CalendarHeader
                screen={screen}
                title={formatJalaliMonthTitle(view.year, view.month)}
                secondaryTitle={
                  dualMonths ? formatJalaliMonthTitle(nextView.year, nextView.month) : undefined
                }
                previousLabel={previousMonthLabel}
                nextLabel={nextMonthLabel}
                onPrevious={() => {
                  shiftView(-1);
                }}
                onNext={() => {
                  shiftView(1);
                }}
                onTitleClick={() => {
                  setSurface("month");
                }}
                onSecondaryTitleClick={() => {
                  setSurface("month");
                }}
              />
              <CalendarPresets>
                {isRange && screen === "desktop"
                  ? DATE_PICKER_RANGE_PRESETS.map((preset, index) => (
                      <PresetChip
                        key={preset}
                        screen={screen}
                        selected={rangePreset === preset}
                        dividerAfter={index === 0}
                        onClick={() => {
                          applyRangePreset(preset);
                        }}
                      >
                        {rangePresetLabels?.[preset] ?? DEFAULT_RANGE_PRESET_LABELS[preset]}
                      </PresetChip>
                    ))
                  : isRange
                    ? DATE_PICKER_SINGLE_PRESETS.map((preset, index) => (
                        <PresetChip
                          key={preset}
                          screen={screen}
                          selected={mobileRangePreset === preset}
                          dividerAfter={index === 0}
                          onClick={() => {
                            applyMobileRangeChip(preset);
                          }}
                        >
                          {singlePresetLabels?.[preset] ?? DEFAULT_SINGLE_PRESET_LABELS[preset]}
                        </PresetChip>
                      ))
                    : DATE_PICKER_SINGLE_PRESETS.map((preset, index) => (
                        <PresetChip
                          key={preset}
                          screen={screen}
                          selected={singlePreset === preset}
                          dividerAfter={index === 0}
                          onClick={() => {
                            applySinglePreset(preset);
                          }}
                        >
                          {singlePresetLabels?.[preset] ?? DEFAULT_SINGLE_PRESET_LABELS[preset]}
                        </PresetChip>
                      ))}
              </CalendarPresets>
              <div className={styles.calendars} data-count={visibleMonths.length}>
                {visibleMonths.map((monthView) => (
                  <div
                    key={`${String(monthView.year)}-${String(monthView.month)}`}
                    className={styles.monthPane}
                  >
                    <CalendarWeekdays labels={JALALI_WEEKDAYS} />
                    <CalendarGrid
                      keyboard={false}
                      label={formatJalaliMonthTitle(monthView.year, monthView.month)}
                    >
                      {chunkJalaliWeeks(jalaliMonthCells(monthView.year, monthView.month)).map(
                        (week, weekIndex) => {
                          const rangeColumns = jalaliWeekInRangeColumns(
                            week,
                            monthView.year,
                            monthView.month,
                            dayInRange,
                            draftRange.start,
                            draftRange.end,
                          );

                          return (
                            <div
                              key={`${String(monthView.year)}-${String(monthView.month)}-week-${String(weekIndex)}`}
                              className={styles.weekRow}
                              role="row"
                            >
                              {rangeColumns ? (
                                <span
                                  className={styles.rangeBar}
                                  data-from-start={rangeColumns.fromRangeStart ? "" : undefined}
                                  data-from-end={rangeColumns.fromRangeEnd ? "" : undefined}
                                  style={
                                    {
                                      gridColumn: `${String(rangeColumns.start)} / ${String(rangeColumns.end)}`,
                                      "--date-range-cols": rangeColumns.end - rangeColumns.start,
                                    } as CSSProperties
                                  }
                                  aria-hidden="true"
                                />
                              ) : null}
                              {week.map((cell, cellIndex) =>
                                cell.kind === "empty" ? (
                                  <CalendarDay
                                    key={cell.key}
                                    empty
                                    style={{ gridColumn: cellIndex + 1 }}
                                  />
                                ) : (
                                  <CalendarDay
                                    key={cell.key}
                                    tone={dayTone({
                                      year: monthView.year,
                                      month: monthView.month,
                                      day: cell.day,
                                    })}
                                    style={{ gridColumn: cellIndex + 1 }}
                                    data-date={jalaliDateKey({
                                      year: monthView.year,
                                      month: monthView.month,
                                      day: cell.day,
                                    })}
                                    tabIndex={
                                      jalaliEquals(focusDate, {
                                        year: monthView.year,
                                        month: monthView.month,
                                        day: cell.day,
                                      })
                                        ? 0
                                        : -1
                                    }
                                    aria-selected={
                                      dayTone({
                                        year: monthView.year,
                                        month: monthView.month,
                                        day: cell.day,
                                      }) === "selected"
                                    }
                                    aria-current={
                                      jalaliEquals(today, {
                                        year: monthView.year,
                                        month: monthView.month,
                                        day: cell.day,
                                      })
                                        ? "date"
                                        : undefined
                                    }
                                    aria-label={`${toFaDigits(cell.day)} ${formatJalaliMonthTitle(monthView.year, monthView.month)}`}
                                    onClick={() => {
                                      selectDay({
                                        year: monthView.year,
                                        month: monthView.month,
                                        day: cell.day,
                                      });
                                    }}
                                    onKeyDown={(event) => {
                                      handleDayKeyDown(event, {
                                        year: monthView.year,
                                        month: monthView.month,
                                        day: cell.day,
                                      });
                                    }}
                                  >
                                    {toFaDigits(cell.day)}
                                  </CalendarDay>
                                ),
                              )}
                            </div>
                          );
                        },
                      )}
                    </CalendarGrid>
                  </div>
                ))}
              </div>
              <CalendarFooter valueLabel={footerLabel}>
                <Button size="medium" screen={screen} onClick={confirm}>
                  {confirmLabel}
                </Button>
              </CalendarFooter>
            </>
          ) : null}
          {surface === "month" ? (
            <>
              <CalendarChooserHeader
                screen={screen}
                title={monthChooserTitle}
                backLabel={backLabel}
                onBack={() => {
                  setSurface("day");
                }}
                onTitleClick={() => {
                  setSurface("year");
                }}
              />
              <div
                className={styles.monthGrid}
                role="grid"
                tabIndex={0}
                aria-label={monthChooserTitle}
                onKeyDown={(event) => {
                  handleChooserKeyDown(event, 3);
                }}
              >
                {JALALI_MONTHS.map((label, index) => (
                  <CalendarMonth
                    key={label}
                    screen={screen}
                    selected={view.month === index + 1}
                    aria-selected={view.month === index + 1}
                    tabIndex={view.month === index + 1 ? 0 : -1}
                    onClick={() => {
                      const nextView = { year: view.year, month: index + 1 };
                      setView(nextView);
                      setFocusDate((current) => ({
                        year: nextView.year,
                        month: nextView.month,
                        day: Math.min(
                          current.day,
                          jalaliDaysInMonth(nextView.year, nextView.month),
                        ),
                      }));
                      setSurface("day");
                    }}
                  >
                    {label}
                  </CalendarMonth>
                ))}
              </div>
            </>
          ) : null}
          {surface === "year" ? (
            <>
              <CalendarChooserHeader
                screen={screen}
                title={yearChooserTitle}
                backLabel={backLabel}
                onBack={() => {
                  setSurface("month");
                }}
              />
              <div
                className={styles.monthGrid}
                role="grid"
                tabIndex={0}
                aria-label={yearChooserTitle}
                onKeyDown={(event) => {
                  handleChooserKeyDown(event, 3);
                }}
              >
                {years.map((year) => (
                  <CalendarMonth
                    key={year}
                    screen={screen}
                    selected={view.year === year}
                    aria-selected={view.year === year}
                    tabIndex={view.year === year ? 0 : -1}
                    onClick={() => {
                      setView((current) => ({ ...current, year }));
                      setFocusDate((current) => ({
                        year,
                        month: current.month,
                        day: Math.min(current.day, jalaliDaysInMonth(year, current.month)),
                      }));
                      setSurface("month");
                    }}
                  >
                    {toFaDigits(year)}
                  </CalendarMonth>
                ))}
              </div>
            </>
          ) : null}
        </Calendar>
      </div>
    </div>
  );
}

function PresetChip({
  screen,
  selected,
  dividerAfter,
  onClick,
  children,
}: {
  screen: DatePickerScreen;
  selected: boolean;
  dividerAfter?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <>
      <Chip
        appearance="outline"
        size="medium"
        screen={screen}
        selected={selected}
        onClick={onClick}
      >
        {children}
      </Chip>
      {dividerAfter ? <span className={styles.presetDivider} aria-hidden="true" /> : null}
    </>
  );
}

export { formatJalaliDate, formatJalaliRange, jalaliToday };
