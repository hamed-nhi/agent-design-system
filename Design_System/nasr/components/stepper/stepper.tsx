import type { HTMLAttributes, LiHTMLAttributes, OlHTMLAttributes, ReactNode } from "react";

import { StepperCheck } from "./icons";
import styles from "./stepper.module.css";

export type StepperAppearance = "number" | "dot";
export type StepperScreen = "desktop" | "mobile";
export type StepperStatus = "upcoming" | "current" | "completed";

export type StepperProps = OlHTMLAttributes<HTMLOListElement> & {
  appearance?: StepperAppearance;
  screen?: StepperScreen;
  children: ReactNode;
};

export function Stepper({
  appearance = "number",
  screen = "desktop",
  className,
  children,
  ...rest
}: StepperProps) {
  const classNames = className ? `${styles.list ?? ""} ${className}` : styles.list;

  return (
    <ol {...rest} className={classNames} data-appearance={appearance} data-screen={screen}>
      {children}
    </ol>
  );
}

export type StepperItemProps = Omit<LiHTMLAttributes<HTMLLIElement>, "title"> & {
  status?: StepperStatus;
  label?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
};

export function StepperItem({
  status = "upcoming",
  label,
  title,
  description,
  className,
  ...rest
}: StepperItemProps) {
  const classNames = className ? `${styles.item ?? ""} ${className}` : styles.item;

  return (
    <li
      {...rest}
      className={classNames}
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.indicator}>
          <span className={styles.number}>{label}</span>
          <span className={styles.currentDot} />
          <StepperCheck className={styles.check ?? ""} />
        </span>
        <span className={styles.connector} />
      </span>
      <span className={styles.copy}>
        <span className={styles.title}>{title}</span>
        {description ? <span className={styles.description}>{description}</span> : null}
      </span>
    </li>
  );
}

export type StepperIndicatorProps = HTMLAttributes<HTMLSpanElement> & {
  status?: StepperStatus;
  appearance?: StepperAppearance;
  screen?: StepperScreen;
  label?: ReactNode;
};

export function StepperIndicator({
  status = "upcoming",
  appearance = "number",
  screen = "desktop",
  label,
  className,
  ...rest
}: StepperIndicatorProps) {
  const classNames = className
    ? `${styles.indicator ?? ""} ${styles.standalone ?? ""} ${className}`
    : `${styles.indicator ?? ""} ${styles.standalone ?? ""}`;

  return (
    <span
      {...rest}
      className={classNames}
      data-status={status}
      data-appearance={appearance}
      data-screen={screen}
    >
      <span className={styles.number}>{label}</span>
      <span className={styles.currentDot} />
      <StepperCheck className={styles.check ?? ""} />
    </span>
  );
}
