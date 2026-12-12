import type { InputHTMLAttributes } from "react";

import styles from "./toggle.module.css";

export type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role">;

export function Toggle({ className, disabled, ...rest }: ToggleProps) {
  const classNames = className ? `${styles.input ?? ""} ${className}` : styles.input;

  return (
    <span className={styles.root}>
      <input {...rest} type="checkbox" role="switch" className={classNames} disabled={disabled} />
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb} />
      </span>
    </span>
  );
}
