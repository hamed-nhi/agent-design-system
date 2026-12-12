"use client";

import { useId, useState } from "react";
import type {
  CSSProperties,
  ChangeEvent,
  ChangeEventHandler,
  InputHTMLAttributes,
  ReactNode,
} from "react";

import { clampNumber, formatFaPercent, ratioPercent } from "./slider-math";
import styles from "./slider.module.css";

export type SliderScreen = "desktop" | "mobile";

export type SliderProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "value" | "defaultValue" | "onChange"
> & {
  value?: number;
  defaultValue?: number;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  label?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  screen?: SliderScreen;
};

export function Slider({
  value,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  label,
  startIcon,
  endIcon,
  screen = "desktop",
  disabled,
  className,
  id,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: SliderProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = useId();
  const isControlled = value !== undefined;
  const [uncontrolled, setUncontrolled] = useState(() => defaultValue ?? min);
  const current = Number(isControlled ? value : uncontrolled);
  const numericMin = Number(min);
  const numericMax = Number(max);
  const progress = ratioPercent(current, numericMin, numericMax);
  const percentLabel = formatFaPercent(current, numericMin, numericMax);
  const labelledBy = mergeDescribedBy(label ? labelId : undefined, ariaLabelledBy);
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (!isControlled) {
      setUncontrolled(Number(event.target.value));
    }
    onChange?.(event);
  }

  return (
    <div
      className={classNames}
      data-screen={screen}
      data-disabled={disabled ? "true" : undefined}
      style={{ "--slider-progress": `${String(progress)}%` } as CSSProperties}
    >
      {label || screen === "mobile" ? (
        <div className={styles.header}>
          {label ? (
            <span id={labelId} className={styles.label}>
              {label}
            </span>
          ) : null}
          {screen === "mobile" ? <span className={styles.headerValue}>{percentLabel}</span> : null}
        </div>
      ) : null}
      <div className={styles.row}>
        {startIcon ? <span className={styles.icon}>{startIcon}</span> : null}
        <span className={styles.trackWrap}>
          <input
            {...rest}
            id={inputId}
            type="range"
            dir="rtl"
            className={styles.input}
            min={min}
            max={max}
            step={step}
            value={clampNumber(current, numericMin, numericMax)}
            disabled={disabled}
            aria-labelledby={labelledBy}
            onChange={handleChange}
          />
          <span className={styles.bubble} aria-hidden="true">
            {percentLabel}
          </span>
        </span>
        {endIcon ? <span className={styles.icon}>{endIcon}</span> : null}
      </div>
    </div>
  );
}

function mergeDescribedBy(...ids: (string | undefined)[]): string | undefined {
  const merged = ids.filter((value): value is string => Boolean(value)).join(" ");
  return merged || undefined;
}
