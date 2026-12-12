import { useId } from "react";
import type { CSSProperties, ReactNode } from "react";

import { formatFaPercent, ratioPercent } from "./slider-math";
import styles from "./slider-progress.module.css";

export type SliderProgressSize = "small" | "medium";
export type SliderProgressScreen = "desktop" | "mobile";

export interface SliderProgressProps {
  value: number;
  min?: number;
  max?: number;
  label?: ReactNode;
  screen?: SliderProgressScreen;
  size?: SliderProgressSize;
  className?: string;
}

export function SliderProgress({
  value,
  min = 0,
  max = 100,
  label,
  screen = "desktop",
  size = "small",
  className,
}: SliderProgressProps) {
  const labelId = useId();
  const percent = ratioPercent(value, min, max);
  const valuemax = max <= min ? min : max;
  const valuenow = max <= min ? (value >= max ? max : min) : Math.min(max, Math.max(min, value));
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <div
      className={classNames}
      data-screen={screen}
      data-size={size}
      role="progressbar"
      aria-valuemin={min}
      aria-valuemax={valuemax}
      aria-valuenow={valuenow}
      aria-labelledby={label ? labelId : undefined}
      style={{ "--slider-progress": `${String(percent)}%` } as CSSProperties}
    >
      <div className={styles.header}>
        {label ? (
          <span id={labelId} className={styles.label}>
            {label}
          </span>
        ) : null}
        <span className={styles.value}>{formatFaPercent(value, min, max)}</span>
      </div>
      <div className={styles.track} aria-hidden="true">
        <span className={styles.fill} />
        <span className={styles.empty} />
      </div>
    </div>
  );
}
