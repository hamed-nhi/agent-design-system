import { useId } from "react";
import type { ReactNode } from "react";

import { Radio, type RadioProps } from "./radio";
import styles from "./radio.module.css";

export type RadioFieldScreen = "desktop" | "mobile";

export type RadioFieldProps = Omit<RadioProps, "className"> & {
  label: ReactNode;
  description?: ReactNode;
  screen?: RadioFieldScreen;
  className?: string;
};

export function RadioField({
  label,
  description,
  screen = "desktop",
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: RadioFieldProps) {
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
      <Radio {...rest} id={inputId} aria-describedby={describedBy} />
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
