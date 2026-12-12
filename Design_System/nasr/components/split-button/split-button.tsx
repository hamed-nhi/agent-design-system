import type { MouseEventHandler, ReactNode } from "react";

import { LinearArrowDown } from "../../icons/internal";
import styles from "./split-button.module.css";

export type SplitButtonAppearance = "filled" | "outlined" | "tonal";
export type SplitButtonSize = "small" | "medium";
export type SplitButtonScreen = "desktop" | "mobile";

export interface SplitButtonProps {
  appearance?: SplitButtonAppearance;
  size?: SplitButtonSize;
  screen?: SplitButtonScreen;
  disabled?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onTrailingClick?: MouseEventHandler<HTMLButtonElement>;
  trailingAriaLabel: string;
  className?: string;
}

export function SplitButton({
  appearance = "filled",
  size = "small",
  screen = "desktop",
  disabled,
  startIcon,
  endIcon,
  children,
  onClick,
  onTrailingClick,
  trailingAriaLabel,
  className,
}: SplitButtonProps) {
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <span className={classNames} data-appearance={appearance} data-size={size} data-screen={screen}>
      <button
        type="button"
        className={styles.leading}
        disabled={disabled}
        onClick={onClick}
        data-start={startIcon ? "true" : "false"}
        data-end={endIcon ? "true" : "false"}
      >
        {startIcon ? <span className={styles.icon}>{startIcon}</span> : null}
        {children}
        {endIcon ? <span className={styles.icon}>{endIcon}</span> : null}
      </button>
      <button
        type="button"
        className={styles.trailing}
        disabled={disabled}
        onClick={onTrailingClick}
        aria-label={trailingAriaLabel}
      >
        <LinearArrowDown className={styles.arrow ?? ""} />
      </button>
    </span>
  );
}
