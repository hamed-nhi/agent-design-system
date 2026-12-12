import type { InputHTMLAttributes, ReactNode } from "react";

import styles from "./metric-field.module.css";

export type MetricFieldInputType = "text" | "number";

export type MetricFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "children"
> & {
  suffix?: ReactNode;
  type?: MetricFieldInputType;
  className?: string;
};

export function MetricField({
  suffix,
  type = "text",
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: MetricFieldProps) {
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <div className={classNames}>
      <div className={styles.box}>
        <input
          {...rest}
          type={type}
          className={styles.control}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          dir="ltr"
        />
      </div>
      {suffix ? <span className={styles.suffix}>{suffix}</span> : null}
    </div>
  );
}
