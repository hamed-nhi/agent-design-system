"use client";

import { useRef } from "react";
import type { InputHTMLAttributes, KeyboardEvent, Ref } from "react";

import { IconButton } from "../icon-button";
import { LinearSearchNormal } from "../../icons/internal";
import styles from "./search.module.css";

export type SearchAppearance = "action" | "simple";
export type SearchSize = "large" | "medium";
export type SearchScreen = "desktop" | "mobile";

type SearchName =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

export type SearchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "children" | "aria-label" | "aria-labelledby"
> & {
  appearance?: SearchAppearance;
  size?: SearchSize;
  screen?: SearchScreen;
  onSearch?: (value: string) => void;
  submitButton?: boolean;
  searchAriaLabel?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & SearchName;

export function Search({
  appearance = "action",
  size = "large",
  screen = "desktop",
  onSearch,
  submitButton = false,
  searchAriaLabel = "جستجو",
  className,
  ref,
  disabled,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: SearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const iconButtonSize = size === "large" ? "medium" : "small";

  function currentValue(): string {
    if (rest.value !== undefined) {
      return String(rest.value);
    }
    return inputRef.current?.value ?? "";
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    rest.onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Enter") {
      return;
    }
    onSearch?.(currentValue());
  }

  const input = (
    <input
      {...rest}
      ref={(node) => {
        inputRef.current = node;
        assignRef(ref, node);
      }}
      type="search"
      className={styles.control}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onKeyDown={appearance === "action" && !submitButton ? handleKeyDown : rest.onKeyDown}
    />
  );

  if (appearance === "simple") {
    return (
      <div
        className={classNames}
        data-appearance={appearance}
        data-size={size}
        data-screen={screen}
      >
        <span className={styles.icon}>
          <LinearSearchNormal />
        </span>
        {input}
      </div>
    );
  }

  return (
    <div className={classNames} data-appearance={appearance} data-size={size} data-screen={screen}>
      {input}
      <IconButton
        type={submitButton ? "submit" : "button"}
        appearance="filled"
        size={iconButtonSize}
        screen={screen}
        icon={<LinearSearchNormal />}
        aria-label={searchAriaLabel}
        disabled={disabled}
        onClick={submitButton ? undefined : () => onSearch?.(currentValue())}
      />
    </div>
  );
}

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") {
    ref(node);
    return;
  }
  if (ref) {
    ref.current = node;
  }
}
