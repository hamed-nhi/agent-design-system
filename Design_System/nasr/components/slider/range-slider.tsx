"use client";

import { useId, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { MetricField } from "../metric-field";
import { clampNumber, ratioPercent } from "./slider-math";
import styles from "./range-slider.module.css";

export type RangeSliderScreen = "desktop" | "mobile";

type LowerName =
  | { lowerAriaLabel: string; lowerAriaLabelledBy?: never }
  | { lowerAriaLabelledBy: string; lowerAriaLabel?: never };

type UpperName =
  | { upperAriaLabel: string; upperAriaLabelledBy?: never }
  | { upperAriaLabelledBy: string; upperAriaLabel?: never };

export type RangeSliderProps = {
  value?: readonly [number, number];
  defaultValue?: readonly [number, number];
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: readonly [number, number]) => void;
  label?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  screen?: RangeSliderScreen;
  disabled?: boolean;
  className?: string;
} & LowerName &
  UpperName;

export function RangeSlider({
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
  ...names
}: RangeSliderProps) {
  const labelId = useId();
  const isControlled = value !== undefined;
  const [uncontrolled, setUncontrolled] = useState<readonly [number, number]>(
    () => defaultValue ?? [min, max],
  );
  const [activeThumb, setActiveThumb] = useState<"lower" | "upper">("upper");
  const current = isControlled ? value : uncontrolled;
  const lower = clampNumber(current[0], min, max);
  const upper = clampNumber(Math.max(current[1], lower), min, max);
  const lowerPercent = ratioPercent(lower, min, max);
  const upperPercent = ratioPercent(upper, min, max);
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const lowerAriaLabel = "lowerAriaLabel" in names ? names.lowerAriaLabel : undefined;
  const upperAriaLabel = "upperAriaLabel" in names ? names.upperAriaLabel : undefined;
  const lowerAriaLabelledBy =
    "lowerAriaLabelledBy" in names ? names.lowerAriaLabelledBy : undefined;
  const upperAriaLabelledBy =
    "upperAriaLabelledBy" in names ? names.upperAriaLabelledBy : undefined;

  function commit(next: readonly [number, number]) {
    if (!isControlled) {
      setUncontrolled(next);
    }
    onChange?.(next);
  }

  function handleLower(nextValue: number) {
    const nextLower = Math.min(clampNumber(nextValue, min, max), upper);
    commit([nextLower, upper]);
  }

  function handleUpper(nextValue: number) {
    const nextUpper = Math.max(clampNumber(nextValue, min, max), lower);
    commit([lower, nextUpper]);
  }

  return (
    <div
      className={classNames}
      data-screen={screen}
      data-disabled={disabled ? "true" : undefined}
      style={
        {
          "--range-lower": `${String(lowerPercent)}%`,
          "--range-upper": `${String(upperPercent)}%`,
        } as CSSProperties
      }
    >
      {label ? (
        <div id={labelId} className={styles.header}>
          {label}
        </div>
      ) : null}
      <div className={styles.row}>
        {startIcon ? <span className={styles.icon}>{startIcon}</span> : null}
        <span className={styles.trackWrap}>
          <span className={styles.track} aria-hidden="true" />
          <input
            type="range"
            dir="rtl"
            className={styles.input}
            data-thumb="lower"
            data-active={activeThumb === "lower" ? "true" : undefined}
            min={min}
            max={max}
            step={step}
            value={lower}
            disabled={disabled}
            aria-label={lowerAriaLabel}
            aria-labelledby={lowerAriaLabelledBy}
            onPointerDown={() => {
              setActiveThumb("lower");
            }}
            onFocus={() => {
              setActiveThumb("lower");
            }}
            onChange={(event) => {
              handleLower(Number(event.target.value));
            }}
          />
          <input
            type="range"
            dir="rtl"
            className={styles.input}
            data-thumb="upper"
            data-active={activeThumb === "upper" ? "true" : undefined}
            min={min}
            max={max}
            step={step}
            value={upper}
            disabled={disabled}
            aria-label={upperAriaLabel}
            aria-labelledby={upperAriaLabelledBy}
            onPointerDown={() => {
              setActiveThumb("upper");
            }}
            onFocus={() => {
              setActiveThumb("upper");
            }}
            onChange={(event) => {
              handleUpper(Number(event.target.value));
            }}
          />
        </span>
        {endIcon ? <span className={styles.icon}>{endIcon}</span> : null}
      </div>
      <div className={styles.metrics}>
        <MetricField
          type="number"
          value={lower}
          min={min}
          max={upper}
          step={step}
          disabled={disabled}
          aria-label={lowerAriaLabel}
          aria-labelledby={lowerAriaLabelledBy}
          onChange={(event) => {
            const next = event.currentTarget.valueAsNumber;
            if (Number.isFinite(next)) {
              handleLower(next);
            }
          }}
        />
        <MetricField
          type="number"
          value={upper}
          min={lower}
          max={max}
          step={step}
          disabled={disabled}
          aria-label={upperAriaLabel}
          aria-labelledby={upperAriaLabelledBy}
          onChange={(event) => {
            const next = event.currentTarget.valueAsNumber;
            if (Number.isFinite(next)) {
              handleUpper(next);
            }
          }}
        />
      </div>
    </div>
  );
}
