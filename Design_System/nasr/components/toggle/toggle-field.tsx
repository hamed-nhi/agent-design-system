import { useId } from "react";
import type { ReactNode } from "react";

import { Toggle, type ToggleProps } from "./toggle";
import styles from "./toggle.module.css";

export type ToggleFieldScreen = "desktop" | "mobile";

export type ToggleFieldProps = Omit<ToggleProps, "className"> & {
  label: ReactNode;
  description?: ReactNode;
  screen?: ToggleFieldScreen;
  className?: string;
};

export function ToggleField({
  label,
  description,
  screen = "desktop",
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: ToggleFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = useId();
  const describedBy = mergeDescribedBy(description ? descriptionId : undefined, ariaDescribedBy);
  const classNames = className ? `${styles.field ?? ""} ${className}` : styles.field;

  return (
    <label
      htmlFor={inputId}
      className={classNames}
      data-screen={screen}
      data-description={description ? "true" : "false"}
    >
      <span className={styles.row}>
        <Toggle {...rest} id={inputId} aria-describedby={describedBy} />
        <span className={styles.separator} aria-hidden="true" />
        <span className={styles.copy}>
          <span className={styles.title}>{label}</span>
          {description ? (
            <span id={descriptionId} className={styles.description}>
              {description}
            </span>
          ) : null}
        </span>
      </span>
      <span className={styles.rule} aria-hidden="true" />
    </label>
  );
}

function mergeDescribedBy(...ids: (string | undefined)[]): string | undefined {
  const merged = ids.filter((value): value is string => Boolean(value)).join(" ");
  return merged || undefined;
}
