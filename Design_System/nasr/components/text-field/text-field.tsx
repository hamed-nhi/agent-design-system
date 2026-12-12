import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

import { RequiredMark } from "../required-mark";
import styles from "./text-field.module.css";

export type TextFieldScreen = "desktop" | "mobile";
export type TextFieldLabelPosition = "over" | "above";
export type TextFieldInputType = "text" | "email" | "tel" | "url" | "password" | "search";

interface TextFieldSharedProps {
  label?: ReactNode;
  /**
   * Marks the field as required: an asterisk after the label and `aria-required` on the control.
   * The browser's own validation stays off; the form validates and shows its own messages.
   */
  required?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  success?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  suffix?: ReactNode;
  screen?: TextFieldScreen;
  labelPosition?: TextFieldLabelPosition;
  className?: string;
}

type SingleLineProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "children"> &
  TextFieldSharedProps & {
    multiline?: false;
    type?: TextFieldInputType;
  };

type MultilineProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "children"> &
  TextFieldSharedProps & {
    multiline: true;
    type?: never;
    startIcon?: never;
    endIcon?: never;
    suffix?: never;
  };

export type TextFieldProps = SingleLineProps | MultilineProps;

export function TextField(props: TextFieldProps) {
  const {
    label,
    description,
    error,
    success,
    screen = "desktop",
    labelPosition = "over",
    className,
    id,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    required,
  } = props;
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = useId();
  const errorId = useId();
  const successId = useId();
  const invalid = Boolean(error);
  const showSuccess = Boolean(success) && !invalid;
  const describedBy = mergeDescribedBy(
    invalid ? errorId : showSuccess ? successId : description ? descriptionId : undefined,
    ariaDescribedBy,
  );
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const message = invalid ? error : showSuccess ? success : description;
  const messageId = invalid
    ? errorId
    : showSuccess
      ? successId
      : description
        ? descriptionId
        : undefined;
  const labelNode = label ? (
    <label className={styles.label} htmlFor={inputId}>
      {label}
      {required ? <RequiredMark /> : null}
    </label>
  ) : null;

  return (
    <div
      className={classNames}
      data-screen={screen}
      data-label-position={labelPosition}
      data-multiline={props.multiline ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      data-success={showSuccess ? "true" : undefined}
    >
      <div className={styles.fieldWrap}>
        {labelPosition === "above" ? labelNode : null}
        <div className={styles.box}>
          {props.multiline ? (
            <textarea
              {...nativeControlProps(props)}
              id={inputId}
              className={styles.control}
              aria-describedby={describedBy}
              aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
              aria-required={required}
            />
          ) : (
            <span className={styles.start}>
              {props.startIcon ? <span className={styles.icon}>{props.startIcon}</span> : null}
              <input
                {...nativeControlProps(props)}
                id={inputId}
                type={props.type ?? "text"}
                className={styles.control}
                aria-describedby={describedBy}
                aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
                aria-required={required}
              />
            </span>
          )}
          {props.multiline ? null : props.suffix || props.endIcon ? (
            <span className={styles.end}>
              {props.suffix ? <span className={styles.suffix}>{props.suffix}</span> : null}
              {props.endIcon ? <span className={styles.icon}>{props.endIcon}</span> : null}
            </span>
          ) : null}
        </div>
        {labelPosition === "over" ? labelNode : null}
      </div>
      {message ? (
        <p id={messageId} className={styles.message}>
          {message}
        </p>
      ) : null}
    </div>
  );
}

const FIELD_KEYS = [
  "label",
  "description",
  "error",
  "success",
  "startIcon",
  "endIcon",
  "suffix",
  "screen",
  "labelPosition",
  "className",
  "multiline",
  "type",
  "id",
  "aria-describedby",
  "aria-invalid",
  "required",
] as const;

type FieldKey = (typeof FIELD_KEYS)[number];

function nativeControlProps<T extends TextFieldProps>(props: T): Omit<T, FieldKey> {
  const rest = { ...props };
  for (const key of FIELD_KEYS) {
    Reflect.deleteProperty(rest, key);
  }
  return rest;
}

function mergeDescribedBy(...ids: (string | undefined)[]): string | undefined {
  const merged = ids.filter((value): value is string => Boolean(value)).join(" ");
  return merged || undefined;
}
