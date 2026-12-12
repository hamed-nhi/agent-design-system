import type { ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./pagination.module.css";

export type PaginationPageScreen = "desktop" | "mobile";

export type PaginationPageProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  selected?: boolean;
  screen?: PaginationPageScreen;
  children: ReactNode;
};

export function PaginationPage({
  selected = false,
  screen = "desktop",
  className,
  type = "button",
  children,
  ...rest
}: PaginationPageProps) {
  const classNames = className ? `${styles.page ?? ""} ${className}` : styles.page;

  return (
    <button
      {...rest}
      type={type}
      className={classNames}
      data-screen={screen}
      data-selected={selected ? "true" : undefined}
      aria-current={selected ? "page" : undefined}
    >
      {children}
    </button>
  );
}
