import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./date-picker.module.css";

export type CalendarDayTone = "default" | "today" | "selected";

export type CalendarDayProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  tone?: CalendarDayTone;
  empty?: boolean;
  children?: ReactNode;
};

export function CalendarDay({
  tone = "default",
  empty = false,
  className,
  type = "button",
  children,
  ...rest
}: CalendarDayProps) {
  const classNames = className ? `${styles.day ?? ""} ${className}` : styles.day;

  if (empty) {
    return <span className={classNames} data-empty="true" />;
  }

  return (
    <button {...rest} type={type} className={classNames} data-tone={tone} data-calendar-day="">
      {children}
    </button>
  );
}

export type CalendarMonthProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  selected?: boolean;
  screen?: "desktop" | "mobile";
  children: ReactNode;
};

export function CalendarMonth({
  selected = false,
  screen = "desktop",
  className,
  type = "button",
  children,
  ...rest
}: CalendarMonthProps) {
  const classNames = className ? `${styles.month ?? ""} ${className}` : styles.month;

  return (
    <button
      {...rest}
      type={type}
      className={classNames}
      data-selected={selected ? "true" : undefined}
      data-screen={screen}
      data-calendar-month=""
    >
      {children}
    </button>
  );
}
