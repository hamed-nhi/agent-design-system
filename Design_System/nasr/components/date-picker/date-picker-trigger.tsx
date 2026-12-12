import type { ButtonHTMLAttributes, ReactNode } from "react";

import { LinearCalendar } from "../../icons/internal";
import styles from "./date-picker.module.css";

export type DatePickerTriggerSize = "small" | "medium" | "large";
export type DatePickerTriggerScreen = "desktop" | "mobile";

export type DatePickerTriggerProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  size?: DatePickerTriggerSize;
  screen?: DatePickerTriggerScreen;
  icon?: ReactNode;
  children: ReactNode;
};

export function DatePickerTrigger({
  size = "small",
  screen = "desktop",
  icon,
  className,
  type = "button",
  children,
  ...rest
}: DatePickerTriggerProps) {
  const classNames = className ? `${styles.trigger ?? ""} ${className}` : styles.trigger;

  return (
    <button {...rest} type={type} className={classNames} data-size={size} data-screen={screen}>
      <span className={styles.triggerLabel}>{children}</span>
      <span className={styles.triggerIcon}>{icon ?? <LinearCalendar />}</span>
    </button>
  );
}
