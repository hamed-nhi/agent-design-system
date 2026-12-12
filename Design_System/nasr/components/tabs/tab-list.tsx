import type { HTMLAttributes, ReactNode } from "react";

import styles from "./tabs.module.css";

export type TabListAppearance = "segmented" | "circle";
export type TabListOrientation = "horizontal" | "vertical";
export type TabListTone = "main" | "inverse" | "transparent";
export type TabListScreen = "desktop" | "mobile";

export type TabListProps = HTMLAttributes<HTMLDivElement> & {
  appearance?: TabListAppearance;
  orientation?: TabListOrientation;
  tone?: TabListTone;
  screen?: TabListScreen;
  children: ReactNode;
};

export function TabList({
  appearance = "segmented",
  orientation = "horizontal",
  tone = "main",
  screen = "desktop",
  className,
  children,
  ...rest
}: TabListProps) {
  const classNames = className ? `${styles.list ?? ""} ${className}` : styles.list;

  return (
    <div
      {...rest}
      className={classNames}
      data-appearance={appearance}
      data-orientation={orientation}
      data-tone={tone}
      data-screen={screen}
    >
      {children}
    </div>
  );
}
