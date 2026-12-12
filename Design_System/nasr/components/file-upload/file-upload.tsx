"use client";

import { useId, useRef, useState } from "react";
import type { DragEvent, ReactNode, Ref } from "react";

import { Button } from "../button";
import { LinearAdd, LinearDocumentUpload } from "../../icons/internal";
import styles from "./file-upload.module.css";

export type FileUploadAppearance = "box" | "input";
export type FileUploadScreen = "desktop" | "mobile";

export interface FileUploadProps {
  appearance?: FileUploadAppearance;
  screen?: FileUploadScreen;
  accept?: string;
  multiple?: boolean;
  name?: string;
  disabled?: boolean;
  onChange?: (files: FileList | null) => void;
  title?: ReactNode;
  hint?: ReactNode;
  actionLabel?: ReactNode;
  children?: ReactNode;
  className?: string;
  id?: string;
  ref?: Ref<HTMLInputElement>;
}

const BOX_TITLE = "یک فایل انتخاب کنید یا بکشید و اینجا رها کنید.";
const INPUT_TITLE = "فایل خود را انتخاب کنید.";
const ACTION_LABEL = "افزودن فایل";
const BOX_HINT_FORMAT = "با فرمت PNG یا PDF";
const BOX_HINT_SIZE = "تا حداکثر ۵۰ مگابایت";

function DefaultBoxHint() {
  return (
    <>
      <span>{BOX_HINT_FORMAT}</span>
      <span className={styles.hintDot} aria-hidden="true" />
      <span>{BOX_HINT_SIZE}</span>
    </>
  );
}

export function FileUpload({
  appearance = "box",
  screen = "desktop",
  accept,
  multiple,
  name,
  disabled,
  onChange,
  title,
  hint,
  actionLabel = ACTION_LABEL,
  children,
  className,
  id,
  ref,
}: FileUploadProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const titleId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const resolvedTitle = title ?? (appearance === "box" ? BOX_TITLE : INPUT_TITLE);
  const boxHint = appearance === "box" ? hint === undefined ? <DefaultBoxHint /> : hint : null;
  const hasBoxHint = appearance === "box" && boxHint != null;

  function assignInput(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === "function") {
      ref(node);
      return;
    }
    if (ref) {
      ref.current = node;
    }
  }

  function openPicker() {
    if (disabled) {
      return;
    }
    inputRef.current?.click();
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (disabled) {
      return;
    }
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (disabled) {
      return;
    }
    onChange?.(event.dataTransfer.files);
  }

  const describedBy = hasBoxHint ? hintId : undefined;

  return (
    <div
      className={classNames}
      data-appearance={appearance}
      data-screen={screen}
      data-disabled={disabled ? "true" : undefined}
    >
      <label
        className={styles.dropzone}
        htmlFor={inputId}
        data-dragging={dragging ? "true" : undefined}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={assignInput}
          id={inputId}
          className={styles.fileInput}
          type="file"
          accept={accept}
          multiple={multiple}
          name={name}
          disabled={disabled}
          aria-labelledby={titleId}
          aria-describedby={describedBy}
          onChange={(event) => onChange?.(event.target.files)}
        />
        {appearance === "box" ? (
          <>
            <span className={styles.leadIcon} aria-hidden="true">
              <LinearDocumentUpload />
            </span>
            <span className={styles.body}>
              <span className={styles.copy}>
                <span id={titleId} className={styles.title}>
                  {resolvedTitle}
                </span>
                {hasBoxHint ? (
                  <span id={hintId} className={styles.hint}>
                    {boxHint}
                  </span>
                ) : null}
              </span>
              <Button
                type="button"
                appearance="outlined"
                size="small"
                screen={screen}
                startIcon={<LinearAdd />}
                disabled={disabled}
                tabIndex={-1}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  openPicker();
                }}
              >
                {actionLabel}
              </Button>
            </span>
          </>
        ) : (
          <>
            <span id={titleId} className={styles.title}>
              {resolvedTitle}
            </span>
            <span className={styles.leadIcon} aria-hidden="true">
              <LinearDocumentUpload />
            </span>
          </>
        )}
      </label>
      {children ? <div className={styles.items}>{children}</div> : null}
    </div>
  );
}
