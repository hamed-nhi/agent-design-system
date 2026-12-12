import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./button.module.css";

export type ButtonAppearance = "filled" | "outlined" | "text" | "tonal";
export type ButtonSize = "small" | "medium" | "large";
export type ButtonScreen = "desktop" | "mobile";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  appearance?: ButtonAppearance;
  size?: ButtonSize;
  screen?: ButtonScreen;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children: ReactNode;
};

export function Button({
  appearance = "filled",
  size = "small",
  screen = "desktop",
  startIcon,
  endIcon,
  disabled,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const classNames = className ? `${styles.button ?? ""} ${className}` : styles.button;

  return (
    <button
      {...rest}
      type={type}
      className={classNames}
      disabled={disabled}
      data-appearance={appearance}
      data-size={size}
      data-screen={screen}
      data-start={startIcon ? "true" : "false"}
      data-end={endIcon ? "true" : "false"}
    >
      {startIcon ? <span className={styles.icon}>{startIcon}</span> : null}
      {children}
      {endIcon ? <span className={styles.icon}>{endIcon}</span> : null}
    </button>
  );
}
