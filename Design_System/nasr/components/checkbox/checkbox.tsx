"use client";

import { useLayoutEffect, useRef } from "react";
import type { InputHTMLAttributes, Ref } from "react";

import { CheckboxCheck } from "./checkbox-check";
import styles from "./checkbox.module.css";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  indeterminate?: boolean;
  ref?: Ref<HTMLInputElement>;
};

export function Checkbox({
  className,
  disabled,
  indeterminate = false,
  ref,
  ...rest
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const classNames = className ? `${styles.input ?? ""} ${className}` : styles.input;

  useLayoutEffect(() => {
    const node = inputRef.current;
    if (node) {
      node.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <span className={styles.root}>
      <input
        {...rest}
        ref={(node) => {
          inputRef.current = node;
          assignRef(ref, node);
          if (node) {
            node.indeterminate = indeterminate;
          }
        }}
        type="checkbox"
        className={classNames}
        disabled={disabled}
        data-indeterminate={indeterminate ? "true" : undefined}
      />
      <span className={styles.control} aria-hidden="true">
        <CheckboxCheck className={styles.check ?? ""} />
        <span className={styles.dash} />
      </span>
    </span>
  );
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}
