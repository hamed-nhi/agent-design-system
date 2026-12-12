import type { CSSProperties, ReactNode } from "react";

import styles from "./badge.module.css";

export type BadgeType = "error" | "success" | "primary" | "warning" | "inverse";
export type BadgePriority = "primary" | "secondary" | "text";
export type BadgeScreen = "desktop" | "mobile";

export interface BadgeProps {
  type?: BadgeType;
  priority?: BadgePriority;
  screen?: BadgeScreen;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Badge({
  type = "error",
  priority = "primary",
  screen = "desktop",
  icon,
  children,
  className,
  style,
}: BadgeProps) {
  const classNames = className ? `${styles.badge ?? ""} ${className}` : styles.badge;

  return (
    <span
      className={classNames}
      data-type={type}
      data-priority={priority}
      data-screen={screen}
      style={style}
    >
      {icon ? <span className={styles.icon}>{icon}</span> : null}
      {children}
    </span>
  );
}
