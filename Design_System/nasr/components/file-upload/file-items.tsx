import type { ReactNode } from "react";

import styles from "./file-items.module.css";

export type FileItemsLayout = "vertical" | "horizontal";
export type FileItemsScreen = "desktop" | "mobile";

export interface FileItemsProps {
  layout?: FileItemsLayout;
  screen?: FileItemsScreen;
  children: ReactNode;
  className?: string;
}

export function FileItems({
  layout = "vertical",
  screen = "desktop",
  children,
  className,
}: FileItemsProps) {
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <div className={classNames} data-layout={layout} data-screen={screen}>
      {children}
    </div>
  );
}
