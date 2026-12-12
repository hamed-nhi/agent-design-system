"use client";

import { useId, useState, type ReactNode } from "react";

import { AccordionChevronDown, AccordionChevronUp } from "../accordion/icons";
import styles from "./tree.module.css";

export type TreeScreen = "desktop" | "mobile";

export interface TreeProps {
  children: ReactNode;
  screen?: TreeScreen;
  className?: string;
  "aria-label"?: string;
}

export function Tree({ children, screen = "desktop", className, ...rest }: TreeProps) {
  const classNames = className ? `${styles.tree ?? ""} ${className}` : styles.tree;

  return (
    <ul className={classNames} data-screen={screen} {...rest}>
      {children}
    </ul>
  );
}

export interface TreeItemProps {
  label: ReactNode;
  icon?: ReactNode;
  trailing?: ReactNode;
  expandable?: boolean;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  disabled?: boolean;
  screen?: TreeScreen;
  className?: string;
  children?: ReactNode;
}

/**
 * Disclosure-per-row tree, not the single-tab-stop ARIA treeview pattern: every
 * row is its own focusable, Tab-reachable button, mirroring how Accordion already
 * exposes nested disclosures in this design system.
 */
export function TreeItem({
  label,
  icon,
  trailing,
  expandable = true,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  disabled = false,
  screen = "desktop",
  className,
  children,
}: TreeItemProps) {
  const generatedId = useId();
  const panelId = `${generatedId}-panel`;
  const isControlled = expanded !== undefined;
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded);
  const isExpanded = expandable && (isControlled ? expanded : uncontrolledExpanded);
  const rootClassName = className ? `${styles.item ?? ""} ${className}` : styles.item;

  function handleToggle() {
    if (!expandable || disabled) {
      return;
    }
    const next = !isExpanded;
    if (!isControlled) {
      setUncontrolledExpanded(next);
    }
    onExpandedChange?.(next);
  }

  return (
    <li
      className={rootClassName}
      data-screen={screen}
      data-expanded={isExpanded ? "true" : undefined}
    >
      <div className={styles.row}>
        {expandable ? (
          <button
            type="button"
            className={styles.disclosure}
            disabled={disabled}
            aria-expanded={isExpanded}
            aria-controls={panelId}
            onClick={handleToggle}
          >
            <span className={styles.chevron}>
              {isExpanded ? <AccordionChevronUp /> : <AccordionChevronDown />}
            </span>
          </button>
        ) : (
          <span className={styles.chevronSpacer} aria-hidden="true" />
        )}
        <span className={styles.content}>
          {icon ? <span className={styles.icon}>{icon}</span> : null}
          <span className={styles.label}>{label}</span>
        </span>
        {trailing ? <span className={styles.trailing}>{trailing}</span> : null}
      </div>
      {expandable ? (
        <div id={panelId} role="group" hidden={!isExpanded} className={styles.panel}>
          {children}
        </div>
      ) : null}
    </li>
  );
}
