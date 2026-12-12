import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import styles from "./tabs.module.css";

export type TabScreen = "desktop" | "mobile";
export type TabIconPlacement = "start" | "above";

interface TabShared {
  selected?: boolean;
  icon?: ReactNode;
  iconPlacement?: TabIconPlacement;
  screen?: TabScreen;
  className?: string;
  children: ReactNode;
}

type TabButtonProps = TabShared &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
    href?: undefined;
  };

type TabLinkProps = TabShared &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
    href: string;
  };

export type TabProps = TabButtonProps | TabLinkProps;

export function Tab({
  selected = false,
  icon,
  iconPlacement = "start",
  screen = "desktop",
  className,
  children,
  ...rest
}: TabProps) {
  const classNames = className ? `${styles.tab ?? ""} ${className}` : styles.tab;
  const content = (
    <span className={styles.inner}>
      {icon ? <span className={styles.icon}>{icon}</span> : null}
      {children}
    </span>
  );

  if (isLink(rest)) {
    const { href, ...linkRest } = rest;
    return (
      <a
        {...linkRest}
        href={href}
        className={classNames}
        data-screen={screen}
        data-placement={iconPlacement}
        data-selected={selected ? "true" : undefined}
        aria-current={selected ? "page" : undefined}
      >
        {content}
      </a>
    );
  }

  const { type = "button", ...buttonRest } = rest;

  return (
    <button
      {...buttonRest}
      type={type}
      className={classNames}
      data-screen={screen}
      data-placement={iconPlacement}
      data-selected={selected ? "true" : undefined}
      aria-pressed={selected}
    >
      {content}
    </button>
  );
}

function isLink(
  rest: Omit<TabProps, keyof TabShared>,
): rest is Omit<TabLinkProps, keyof TabShared> {
  return "href" in rest && typeof rest.href === "string";
}
