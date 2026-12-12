"use client";

import type { HTMLAttributes, ReactNode } from "react";

import { GuideClearIcon } from "./icons";
import styles from "./tooltip.module.css";

export type GuideDirection = "up" | "down" | "left" | "right";

export type GuideProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  direction?: GuideDirection;
  title: ReactNode;
  onDismiss?: () => void;
  dismissLabel: string;
  children: ReactNode;
};

export function Guide({
  direction = "up",
  title,
  onDismiss,
  dismissLabel,
  children,
  className,
  ...rest
}: GuideProps) {
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <div {...rest} className={classNames} data-direction={direction}>
      <span className={styles.arrow} aria-hidden="true" />
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        <button
          type="button"
          className={styles.dismiss}
          onClick={onDismiss}
          aria-label={dismissLabel}
        >
          <GuideClearIcon />
        </button>
      </div>
      <span className={styles.text}>{children}</span>
    </div>
  );
}
