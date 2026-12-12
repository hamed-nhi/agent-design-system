import type { HTMLAttributes, ReactNode } from "react";

import { IconButton } from "../icon-button";
import { LinearSearchNormal } from "../../icons/internal";
import styles from "./filter.module.css";

export type FilterBarScreen = "desktop" | "mobile";

export type FilterBarProps = HTMLAttributes<HTMLDivElement> & {
  screen?: FilterBarScreen;
  onSearch?: () => void;
  searchAriaLabel?: string;
  searchIcon?: ReactNode;
  children: ReactNode;
};

export function FilterBar({
  screen = "desktop",
  onSearch,
  searchAriaLabel = "جستجو",
  searchIcon,
  className,
  children,
  ...rest
}: FilterBarProps) {
  const classNames = className ? `${styles.bar ?? ""} ${className}` : styles.bar;

  return (
    <div {...rest} className={classNames} data-screen={screen}>
      <div className={styles.items}>{children}</div>
      <IconButton
        type="button"
        appearance="filled"
        size="medium"
        screen={screen}
        icon={searchIcon ?? <LinearSearchNormal />}
        aria-label={searchAriaLabel}
        onClick={onSearch}
      />
    </div>
  );
}
