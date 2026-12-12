import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./icon-button.module.css";

export type IconButtonAppearance = "filled" | "outlined" | "text";
export type IconButtonSize = "small" | "medium";
export type IconButtonScreen = "desktop" | "mobile";

type IconButtonBaseProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label" | "aria-labelledby"
> & {
  appearance?: IconButtonAppearance;
  size?: IconButtonSize;
  screen?: IconButtonScreen;
  icon: ReactNode;
};

export type IconButtonProps = IconButtonBaseProps &
  (
    | { "aria-label": string; "aria-labelledby"?: never }
    | { "aria-labelledby": string; "aria-label"?: never }
  );

export function IconButton({
  appearance = "filled",
  size = "small",
  screen = "desktop",
  icon,
  disabled,
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  const classNames = className ? `${styles.iconButton ?? ""} ${className}` : styles.iconButton;

  return (
    <button
      {...rest}
      type={type}
      className={classNames}
      disabled={disabled}
      data-appearance={appearance}
      data-size={size}
      data-screen={screen}
    >
      <span className={styles.surface}>
        <span className={styles.icon}>{icon}</span>
      </span>
    </button>
  );
}
