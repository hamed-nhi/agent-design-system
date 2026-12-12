import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./fab.module.css";

export type FabSize = "small" | "medium" | "large";
export type FabScreen = "desktop" | "mobile";

export type FabProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  size?: FabSize;
  screen?: FabScreen;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children: ReactNode;
};

export function Fab({
  size = "small",
  screen = "desktop",
  startIcon,
  endIcon,
  disabled,
  className,
  type = "button",
  children,
  ...rest
}: FabProps) {
  const classNames = className ? `${styles.fab ?? ""} ${className}` : styles.fab;

  return (
    <button
      {...rest}
      type={type}
      className={classNames}
      disabled={disabled}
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
