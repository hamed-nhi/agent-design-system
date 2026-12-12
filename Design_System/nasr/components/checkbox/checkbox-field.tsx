import { useId } from "react";
import type { ReactNode } from "react";

import { Checkbox, type CheckboxProps } from "./checkbox";
import styles from "./checkbox.module.css";

export type CheckboxFieldScreen = "desktop" | "mobile";

export type CheckboxFieldProps = Omit<CheckboxProps, "className"> & {
  label: ReactNode;
  description?: ReactNode;
  screen?: CheckboxFieldScreen;
  className?: string;
};

export function CheckboxField({
  label,
  description,
  screen = "desktop",
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: CheckboxFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = useId();
  const describedBy = mergeDescribedBy(description ? descriptionId : undefined, ariaDescribedBy);
  const classNames = className ? `${styles.field ?? ""} ${className}` : styles.field;

  return (
    <label
      className={classNames}
      data-screen={screen}
      data-description={description ? "true" : "false"}
    >
      <Checkbox {...rest} id={inputId} aria-describedby={describedBy} />
      <span className={styles.copy}>
        <span className={styles.title}>{label}</span>
        {description ? (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}

function mergeDescribedBy(...ids: (string | undefined)[]): string | undefined {
  const merged = ids.filter((value): value is string => Boolean(value)).join(" ");
  return merged || undefined;
}
