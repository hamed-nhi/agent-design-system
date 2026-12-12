"use client";

import { LinearArrowDown } from "@/design-system/icons/internal";

import { Dropdown, DropdownOption } from "../dropdown-menu";
import { TextField, type TextFieldProps } from "../text-field";
import styles from "./text-field-unit.module.css";

export interface TextFieldUnitOption {
  value: string;
  /** Shown in the list. */
  label: string;
  /** Shown on the trigger when set, e.g. a currency code for a long currency name. */
  shortLabel?: string;
}

type SingleLineTextFieldProps = Extract<TextFieldProps, { multiline?: false }>;

export type TextFieldUnitProps = Omit<
  SingleLineTextFieldProps,
  "children" | "suffix" | "endIcon"
> & {
  /** Selected unit value; "" when no unit is chosen. */
  unit: string;
  units: readonly TextFieldUnitOption[];
  onUnitChange: (unit: string) => void;
  /** Trigger text while no unit is chosen, e.g. «واحد اعتبار». */
  unitPlaceholder: string;
  /** Accessible name of the unit trigger. Defaults to `unitPlaceholder`. */
  unitLabel?: string;
  /** Adds a first option that clears the unit. */
  emptyUnitLabel?: string;
  unitDisabled?: boolean;
};

/**
 * A number (or short text) with its unit chosen inside the same field:
 * the unit trigger sits at the end of the box and opens a unit list.
 */
export function TextFieldUnit({
  unit,
  units,
  onUnitChange,
  unitPlaceholder,
  unitLabel,
  emptyUnitLabel,
  unitDisabled,
  className,
  disabled,
  ...fieldProps
}: TextFieldUnitProps) {
  const selected = units.find((option) => option.value === unit) ?? null;
  const classNames = className ? `${styles.root ?? ""} ${className}` : (styles.root ?? "");

  return (
    <TextField
      {...fieldProps}
      className={classNames}
      {...(disabled !== undefined ? { disabled } : {})}
      suffix={
        <Dropdown
          className={styles.unit ?? ""}
          trigger={
            <button
              type="button"
              className={styles.trigger}
              disabled={disabled === true || unitDisabled === true}
              aria-label={`${unitLabel ?? unitPlaceholder}: ${selected?.label ?? "انتخاب نشده"}`}
              data-empty={selected ? undefined : "true"}
              title={selected?.shortLabel ? selected.label : undefined}
            >
              <span className={styles.triggerText}>
                {selected ? (selected.shortLabel ?? selected.label) : unitPlaceholder}
              </span>
              <LinearArrowDown className={styles.chevron ?? ""} />
            </button>
          }
        >
          {emptyUnitLabel ? (
            <DropdownOption
              selected={unit === ""}
              onClick={() => {
                onUnitChange("");
              }}
            >
              {emptyUnitLabel}
            </DropdownOption>
          ) : null}
          {units.map((option) => (
            <DropdownOption
              key={option.value}
              selected={option.value === unit}
              onClick={() => {
                onUnitChange(option.value);
              }}
            >
              {option.label}
            </DropdownOption>
          ))}
        </Dropdown>
      }
    />
  );
}
