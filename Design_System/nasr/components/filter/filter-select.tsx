import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./filter.module.css";

export type FilterSelectScreen = "desktop" | "mobile";

export type FilterSelectProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  label: ReactNode;
  value?: ReactNode;
  screen?: FilterSelectScreen;
};

export function FilterSelect({
  label,
  value = "انتخاب نشده است",
  screen = "desktop",
  className,
  type = "button",
  ...rest
}: FilterSelectProps) {
  const classNames = className ? `${styles.select ?? ""} ${className}` : styles.select;

  return (
    <button {...rest} type={type} className={classNames} data-screen={screen}>
      <span className={styles.title}>{label}</span>
      <span className={styles.value}>{value}</span>
    </button>
  );
}
