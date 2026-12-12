import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./chip.module.css";

export type ChipAppearance = "tonal" | "outline";
export type ChipSize = "small" | "medium" | "large";
export type ChipScreen = "desktop" | "mobile";

export type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  appearance?: ChipAppearance;
  size?: ChipSize;
  screen?: ChipScreen;
  selected?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children: ReactNode;
};

export function Chip({
  appearance = "tonal",
  size = "small",
  screen = "desktop",
  selected,
  startIcon,
  endIcon,
  disabled,
  className,
  children,
  ...rest
}: ChipProps) {
  const classNames = className ? `${styles.chip ?? ""} ${className}` : styles.chip;

  return (
    <button
      {...rest}
      type="button"
      className={classNames}
      disabled={disabled}
      aria-pressed={selected}
      data-appearance={appearance}
      data-size={size}
      data-screen={screen}
      data-selected={selected ? "true" : undefined}
      data-start={startIcon ? "true" : "false"}
      data-end={endIcon ? "true" : "false"}
    >
      {startIcon ? <span className={styles.icon}>{startIcon}</span> : null}
      {children}
      {endIcon ? <span className={styles.icon}>{endIcon}</span> : null}
    </button>
  );
}
