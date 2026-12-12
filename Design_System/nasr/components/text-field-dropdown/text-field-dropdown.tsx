"use client";

import type { ReactNode } from "react";

import { LinearArrowDown } from "@/design-system/icons/internal";

import { Dropdown, DropdownOption, type DropdownOptionProps } from "../dropdown-menu";
import { TextField, type TextFieldProps } from "../text-field";
import styles from "./text-field-dropdown.module.css";

export type TextFieldDropdownOption = Omit<DropdownOptionProps, "children"> & {
  value: string;
  label: ReactNode;
};

type SingleLineTextFieldProps = Extract<TextFieldProps, { multiline?: false }>;

export type TextFieldDropdownProps = Omit<
  SingleLineTextFieldProps,
  "children" | "value" | "onChange" | "readOnly" | "endIcon"
> & {
  value: string;
  options: readonly TextFieldDropdownOption[];
  onValueChange: (value: string) => void;
  searchable?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
};

export function TextFieldDropdown({
  value,
  options,
  onValueChange,
  searchable = false,
  searchValue,
  onSearchChange,
  searchLabel,
  ...fieldProps
}: TextFieldDropdownProps) {
  return (
    <Dropdown
      className={styles.root ?? ""}
      searchable={searchable}
      {...(searchValue !== undefined ? { searchValue } : {})}
      {...(onSearchChange !== undefined ? { onSearchChange } : {})}
      {...(searchLabel !== undefined ? { searchLabel } : {})}
      trigger={<TextField {...fieldProps} readOnly value={value} endIcon={<LinearArrowDown />} />}
    >
      {options.map(({ value: optionValue, label, ...optionProps }) => (
        <DropdownOption
          key={optionValue}
          {...optionProps}
          selected={optionValue === value || optionProps.selected === true}
          onClick={() => {
            onValueChange(optionValue);
          }}
        >
          {label}
        </DropdownOption>
      ))}
    </Dropdown>
  );
}
