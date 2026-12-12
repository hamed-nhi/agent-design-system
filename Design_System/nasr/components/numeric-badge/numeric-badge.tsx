import type { CSSProperties, ReactNode } from "react";

import styles from "./numeric-badge.module.css";

export type NumericBadgeSize = "small" | "medium" | "large";
export type NumericBadgePriority = "primary" | "secondary";
export type NumericBadgeScreen = "desktop" | "mobile";
export type NumericBadgeMode = "count" | "dot";

interface NumericBadgeSharedProps {
  size?: NumericBadgeSize;
  className?: string;
  style?: CSSProperties;
}

export type NumericBadgeCountProps = NumericBadgeSharedProps & {
  mode: "count";
  value: ReactNode;
  priority?: NumericBadgePriority;
  screen?: NumericBadgeScreen;
};

export type NumericBadgeDotProps = NumericBadgeSharedProps & {
  mode: "dot";
};

export type NumericBadgeProps = NumericBadgeCountProps | NumericBadgeDotProps;

export function NumericBadge(props: NumericBadgeProps) {
  const { size = "small", className, style } = props;
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  if (props.mode === "dot") {
    return <span className={classNames} data-kind="dot" data-size={size} style={style} />;
  }

  const { value, priority = "primary", screen = "desktop" } = props;

  return (
    <span
      className={classNames}
      data-kind="count"
      data-size={size}
      data-priority={priority}
      data-screen={screen}
      style={style}
    >
      {value}
    </span>
  );
}
