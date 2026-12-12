"use client";

import { useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";

import { Button } from "../button";
import { LinearArrowDown } from "../../icons/internal";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import styles from "./date-picker.module.css";

export type CalendarScreen = "desktop" | "mobile";
export type CalendarMode = "day" | "period";
export type CalendarSurface = "day" | "month" | "year";

export type CalendarProps = HTMLAttributes<HTMLDivElement> & {
  screen?: CalendarScreen;
  mode?: CalendarMode;
  surface?: CalendarSurface;
  children: ReactNode;
};

export function Calendar({
  screen = "desktop",
  mode = "day",
  surface = "day",
  className,
  children,
  ...rest
}: CalendarProps) {
  const classNames = className ? `${styles.calendar ?? ""} ${className}` : styles.calendar;

  return (
    <div
      {...rest}
      className={classNames}
      data-screen={screen}
      data-mode={mode}
      data-surface={surface}
    >
      {children}
    </div>
  );
}

export interface CalendarHeaderProps {
  title: ReactNode;
  secondaryTitle?: ReactNode;
  screen?: CalendarScreen;
  previousLabel?: string;
  nextLabel?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  onTitleClick?: () => void;
  onSecondaryTitleClick?: () => void;
}

export function CalendarHeader({
  title,
  secondaryTitle,
  screen = "desktop",
  previousLabel = "ماه قبل",
  nextLabel = "ماه بعد",
  onPrevious,
  onNext,
  onTitleClick,
  onSecondaryTitleClick,
}: CalendarHeaderProps) {
  return (
    <div className={styles.header} data-screen={screen}>
      <button type="button" className={styles.nav} aria-label={previousLabel} onClick={onPrevious}>
        <ChevronRightIcon />
      </button>
      {secondaryTitle ? (
        <div className={styles.dualTitles}>
          <button type="button" className={styles.title} onClick={onTitleClick}>
            <span className={styles.titleIcon}>
              <LinearArrowDown />
            </span>
            {title}
          </button>
          <button
            type="button"
            className={styles.title}
            onClick={onSecondaryTitleClick ?? onTitleClick}
          >
            <span className={styles.titleIcon}>
              <LinearArrowDown />
            </span>
            {secondaryTitle}
          </button>
        </div>
      ) : (
        <button type="button" className={styles.title} onClick={onTitleClick}>
          <span className={styles.titleIcon}>
            <LinearArrowDown />
          </span>
          {title}
        </button>
      )}
      <button type="button" className={styles.nav} aria-label={nextLabel} onClick={onNext}>
        <ChevronLeftIcon />
      </button>
    </div>
  );
}

export interface CalendarChooserHeaderProps {
  title: ReactNode;
  screen?: CalendarScreen;
  backLabel?: string;
  onBack: () => void;
  onTitleClick?: () => void;
}

export function CalendarChooserHeader({
  title,
  screen = "desktop",
  backLabel = "بازگشت",
  onBack,
  onTitleClick,
}: CalendarChooserHeaderProps) {
  return (
    <div className={styles.chooserHeader} data-screen={screen}>
      {onTitleClick ? (
        <button type="button" className={styles.chooserTitle} onClick={onTitleClick}>
          {title}
        </button>
      ) : (
        <p className={styles.chooserTitle}>{title}</p>
      )}
      <Button
        appearance="text"
        size="small"
        screen={screen}
        endIcon={<ChevronLeftIcon />}
        onClick={onBack}
      >
        {backLabel}
      </Button>
    </div>
  );
}

export type CalendarPresetsProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function CalendarPresets({ className, children, ...rest }: CalendarPresetsProps) {
  const classNames = className ? `${styles.presets ?? ""} ${className}` : styles.presets;

  return (
    <div {...rest} className={classNames}>
      {children}
    </div>
  );
}

export interface CalendarWeekdaysProps {
  labels: readonly ReactNode[];
}

export function CalendarWeekdays({ labels }: CalendarWeekdaysProps) {
  return (
    <div className={styles.weekdays} role="row">
      {labels.map((label, index) => (
        <div key={index} className={styles.weekday} role="columnheader">
          {label}
        </div>
      ))}
    </div>
  );
}

export interface CalendarGridProps {
  children: ReactNode;
  label?: string;
  keyboard?: boolean;
}

export function CalendarGrid({ children, label = "تقویم", keyboard = true }: CalendarGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!keyboard) {
      return;
    }

    const keys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) {
      return;
    }

    const buttons = Array.from(
      rootRef.current?.querySelectorAll<HTMLButtonElement>("button[data-calendar-day]") ?? [],
    );
    if (buttons.length === 0) {
      return;
    }

    const current = document.activeElement;
    const index = buttons.findIndex((button) => button === current);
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
      next = index + 7;
    } else if (event.key === "ArrowUp") {
      next = index - 7;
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

  return (
    <div
      ref={rootRef}
      role="grid"
      tabIndex={0}
      aria-label={label}
      className={styles.grid}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}

export interface CalendarFooterProps {
  valueLabel?: ReactNode;
  children?: ReactNode;
}

export function CalendarFooter({ valueLabel, children }: CalendarFooterProps) {
  return (
    <div className={styles.footer}>
      {valueLabel ? <p className={styles.footerValue}>{valueLabel}</p> : null}
      {children}
    </div>
  );
}
