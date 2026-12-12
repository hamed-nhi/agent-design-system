"use client";

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

import { LinearCloseCircle } from "../../icons/internal";
import styles from "./toast.module.css";

export const TOAST_DEFAULT_DURATION_MS = 3000;

export type ToastTone = "primary" | "warning" | "error";
export type ToastScreen = "desktop" | "mobile";

export type ToastProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  tone?: ToastTone;
  screen?: ToastScreen;
  icon?: ReactNode;
  action?: ReactNode;
  progress?: number;
  duration?: number;
  onDismiss?: () => void;
  dismissLabel: string;
  children: ReactNode;
};

export type ToastViewportProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function ToastViewport({ className, children, ...rest }: ToastViewportProps) {
  const classNames = className ? `${styles.viewport ?? ""} ${className}` : styles.viewport;

  return (
    <div {...rest} className={classNames} role="region" aria-label="اعلان‌ها">
      {children}
    </div>
  );
}

export function Toast({
  tone = "primary",
  screen = "desktop",
  icon,
  action,
  progress,
  duration = TOAST_DEFAULT_DURATION_MS,
  onDismiss,
  dismissLabel,
  children,
  className,
  style,
  ...rest
}: ToastProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onDismissRef = useRef(onDismiss);
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const controlled = progress !== undefined;
  const autoDismiss = Boolean(onDismiss) && duration > 0 && !controlled;
  const clamped = controlled ? Math.min(1, Math.max(0, progress)) : 0;

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!autoDismiss) {
      return;
    }

    const element = rootRef.current;
    let remaining = duration;
    let startedAt = performance.now();
    let paused = false;
    let timer = window.setTimeout(() => onDismissRef.current?.(), remaining);

    const pause = () => {
      if (paused) {
        return;
      }
      paused = true;
      window.clearTimeout(timer);
      remaining -= performance.now() - startedAt;
      element?.setAttribute("data-paused", "true");
    };

    const resume = () => {
      if (!paused) {
        return;
      }
      paused = false;
      startedAt = performance.now();
      element?.removeAttribute("data-paused");
      timer = window.setTimeout(() => onDismissRef.current?.(), Math.max(0, remaining));
    };

    element?.addEventListener("mouseenter", pause);
    element?.addEventListener("mouseleave", resume);

    return () => {
      window.clearTimeout(timer);
      element?.removeEventListener("mouseenter", pause);
      element?.removeEventListener("mouseleave", resume);
      element?.removeAttribute("data-paused");
    };
  }, [autoDismiss, duration, children]);

  return (
    <div
      {...rest}
      ref={rootRef}
      className={classNames}
      data-tone={tone}
      data-screen={screen}
      role={tone === "error" ? "alert" : "status"}
      style={{
        ...style,
        ...(controlled ? { "--ds-toast-progress": String(clamped) } : undefined),
        ...(autoDismiss ? { "--ds-toast-duration": `${String(duration)}ms` } : undefined),
      }}
    >
      <div className={styles.message}>
        {icon ? <span className={styles.icon}>{icon}</span> : null}
        <span className={styles.text}>{children}</span>
      </div>
      <div className={styles.actions}>
        {action ? <span className={styles.action}>{action}</span> : null}
        {onDismiss ? (
          <button
            type="button"
            className={styles.dismiss}
            onClick={onDismiss}
            aria-label={dismissLabel}
          >
            <LinearCloseCircle />
          </button>
        ) : null}
      </div>
      {controlled || autoDismiss ? (
        <span
          key={autoDismiss ? String(duration) : "controlled"}
          className={styles.progress}
          data-mode={autoDismiss ? "auto" : "controlled"}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
