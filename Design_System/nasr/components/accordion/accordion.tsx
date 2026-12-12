"use client";

import { useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

import { AccordionChevronDown, AccordionChevronUp } from "./icons";
import styles from "./accordion.module.css";

export type AccordionScreen = "desktop" | "mobile";

export type AccordionProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "title" | "type"
> & {
  title: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  screen?: AccordionScreen;
};

export function Accordion({
  title,
  children,
  icon,
  badge,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  screen = "desktop",
  className,
  disabled,
  id,
  onClick,
  ...rest
}: AccordionProps) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-trigger`;
  const panelId = `${generatedId}-panel`;
  const isControlled = expanded !== undefined;
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded);
  const isExpanded = isControlled ? expanded : uncontrolledExpanded;

  const rootClassName = className ? `${styles.root ?? ""} ${className}` : styles.root;

  function handleClick() {
    const next = !isExpanded;
    if (!isControlled) {
      setUncontrolledExpanded(next);
    }
    onExpandedChange?.(next);
  }

  return (
    <div
      className={rootClassName}
      data-screen={screen}
      data-expanded={isExpanded ? "true" : undefined}
    >
      <button
        {...rest}
        id={triggerId}
        type="button"
        className={styles.trigger}
        disabled={disabled}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            handleClick();
          }
        }}
      >
        <span className={styles.start}>
          {icon ? <span className={styles.icon}>{icon}</span> : null}
          <span className={styles.title}>{title}</span>
        </span>
        <span className={styles.end}>
          {badge ? <span className={styles.badge}>{badge}</span> : null}
          <span className={styles.chevron}>
            {isExpanded ? <AccordionChevronUp /> : <AccordionChevronDown />}
          </span>
        </span>
      </button>
      <div
        id={panelId}
        role="region"
        hidden={!isExpanded}
        aria-labelledby={triggerId}
        className={styles.panel}
      >
        {children}
      </div>
    </div>
  );
}
