import type { CSSProperties, ReactNode } from "react";

import { Badge } from "../badge";
import {
  InternalCustomRepeatGroup2,
  LinearCloseCircle,
  LinearInfoCircle,
  LinearRefresh2,
  TwotoneInfoCircle,
  TwotoneTickCircle,
} from "../../icons/internal";
import styles from "./file-item.module.css";

export type FileItemStatus = "uploading" | "uploaded" | "error";
export type FileItemScreen = "desktop" | "mobile";

interface FileItemShared {
  fileName: ReactNode;
  meta?: ReactNode;
  icon?: ReactNode;
  onRemove?: () => void;
  removeAriaLabel: string;
  statusLabel?: string;
  screen?: FileItemScreen;
  className?: string;
}

export type FileItemUploadedProps = FileItemShared & {
  status?: "uploaded";
};

export type FileItemUploadingProps = FileItemShared & {
  status: "uploading";
  progress?: number;
};

export type FileItemErrorProps = FileItemShared & {
  status: "error";
  onRetry?: () => void;
  retryAriaLabel?: string;
};

export type FileItemProps = FileItemUploadedProps | FileItemUploadingProps | FileItemErrorProps;

const STATUS_LABEL = {
  uploading: "در حال بارگزاری",
  uploaded: "بارگزاری شده",
  error: "خطا در بارگزاری",
} as const;

export function FileItem(props: FileItemProps) {
  const status = props.status ?? "uploaded";
  const {
    fileName,
    meta,
    icon,
    onRemove,
    removeAriaLabel,
    statusLabel,
    screen = "desktop",
    className,
  } = props;
  const resolvedStatusLabel = statusLabel ?? STATUS_LABEL[status];
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const progress = props.status === "uploading" ? (props.progress ?? 0) : 0;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const badgeType =
    status === "uploaded" ? "success" : status === "uploading" ? "warning" : "error";
  const badgeIcon =
    status === "uploaded" ? (
      <TwotoneTickCircle />
    ) : status === "uploading" ? (
      <InternalCustomRepeatGroup2 />
    ) : (
      <TwotoneInfoCircle />
    );
  const retryAriaLabel =
    props.status === "error" ? (props.retryAriaLabel ?? "تلاش دوباره") : undefined;
  const onRetry = props.status === "error" ? props.onRetry : undefined;

  return (
    <div
      className={classNames}
      data-status={status}
      data-screen={screen}
      style={
        {
          "--file-progress": `${String(clampedProgress)}%`,
        } as CSSProperties
      }
    >
      <div className={styles.row}>
        <div className={styles.main}>
          {icon ? <span className={styles.fileIcon}>{icon}</span> : null}
          <div className={styles.copy}>
            <div className={styles.fileName} dir="auto">
              {fileName}
            </div>
            <div className={styles.metaRow}>
              {meta ? <span className={styles.meta}>{meta}</span> : null}
              {meta ? <span className={styles.metaDot} aria-hidden="true" /> : null}
              <Badge type={badgeType} priority="text" screen={screen} icon={badgeIcon}>
                {resolvedStatusLabel}
              </Badge>
              {status === "error" ? (
                <span className={styles.extraInfo} aria-hidden="true">
                  <LinearInfoCircle />
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <div className={styles.actions}>
          {status === "error" && onRetry ? (
            <button
              type="button"
              className={styles.iconButton}
              aria-label={retryAriaLabel}
              onClick={onRetry}
            >
              <LinearRefresh2 />
            </button>
          ) : null}
          {onRemove ? (
            <button
              type="button"
              className={styles.iconButton}
              aria-label={removeAriaLabel}
              onClick={onRemove}
            >
              <LinearCloseCircle />
            </button>
          ) : null}
        </div>
      </div>
      {status === "uploading" ? (
        <div
          className={styles.progress}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clampedProgress)}
        />
      ) : null}
    </div>
  );
}
