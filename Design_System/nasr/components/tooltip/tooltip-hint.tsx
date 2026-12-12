"use client";

import { useId, type HTMLAttributes, type ReactNode } from "react";

import { LinearInfoCircle } from "../../icons/internal";
import { HintBubbleLeftShape, HintBubbleRightShape } from "./icons";
import styles from "./tooltip.module.css";

export type TooltipHintDirection = "left" | "right";

type TooltipHintShared = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  direction?: TooltipHintDirection;
  open?: boolean;
  children: ReactNode;
};

export type TooltipHintTriggerProps = TooltipHintShared & {
  hideTrigger?: false;
  trigger?: ReactNode;
  triggerLabel: string;
};

export type TooltipHintStandaloneProps = TooltipHintShared & {
  hideTrigger: true;
  trigger?: never;
  triggerLabel?: never;
};

export type TooltipHintProps = TooltipHintTriggerProps | TooltipHintStandaloneProps;

const HINT_OWN_KEYS = [
  "direction",
  "open",
  "hideTrigger",
  "trigger",
  "triggerLabel",
  "children",
  "className",
] as const;

function htmlRest(props: TooltipHintProps): HTMLAttributes<HTMLDivElement> {
  const rest = { ...props } as Record<string, unknown>;
  for (const key of HINT_OWN_KEYS) {
    Reflect.deleteProperty(rest, key);
  }
  return rest;
}

export function TooltipHint(props: TooltipHintProps) {
  const direction = props.direction ?? "left";
  const hideTrigger = props.hideTrigger === true;
  const open = props.open;
  const children = props.children;
  const className = props.className;
  const trigger = hideTrigger ? undefined : props.trigger;
  const triggerLabel = hideTrigger ? undefined : props.triggerLabel;
  const generatedId = useId();
  const tooltipId = `${generatedId}-hint`;
  const classNames = className ? `${styles.hint ?? ""} ${className}` : styles.hint;
  const isOpen = hideTrigger || open === true;

  const bubble = (
    <span id={tooltipId} role="tooltip" className={styles.hintBubble} data-direction={direction}>
      {direction === "left" ? (
        <HintBubbleLeftShape className={styles.hintShape ?? ""} />
      ) : (
        <HintBubbleRightShape className={styles.hintShape ?? ""} />
      )}
      <span className={styles.hintText}>{children}</span>
    </span>
  );

  const triggerControl = hideTrigger ? null : (
    <button
      type="button"
      className={styles.hintTrigger}
      aria-label={triggerLabel}
      aria-describedby={tooltipId}
    >
      {trigger ?? <LinearInfoCircle />}
    </button>
  );

  return (
    <div
      {...htmlRest(props)}
      className={classNames}
      data-direction={direction}
      data-open={isOpen ? "true" : undefined}
      dir="ltr"
    >
      {direction === "left" ? (
        <>
          {bubble}
          {triggerControl}
        </>
      ) : (
        <>
          {triggerControl}
          {bubble}
        </>
      )}
    </div>
  );
}
