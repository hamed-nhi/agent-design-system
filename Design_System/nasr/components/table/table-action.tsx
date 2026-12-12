"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";

import {
  IconButton,
  type IconButtonAppearance,
  type IconButtonScreen,
  type IconButtonSize,
} from "../icon-button";
import styles from "./table.module.css";

export type TableActionProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label" | "aria-labelledby" | "title"
> & {
  label: string;
  icon: ReactNode;
  appearance?: IconButtonAppearance;
  size?: IconButtonSize;
  screen?: IconButtonScreen;
  tone?: "default" | "danger";
};

export function TableAction({
  label,
  icon,
  appearance = "text",
  size = "small",
  screen = "desktop",
  tone = "default",
  className,
  ...rest
}: TableActionProps) {
  const classNames = className ? `${styles.action ?? ""} ${className}` : styles.action;
  const anchor = useRef<HTMLSpanElement>(null);
  const [tooltip, setTooltip] = useState<{ left: number; top: number; below: boolean } | null>(null);

  const showTooltip = () => {
    const rect = anchor.current?.getBoundingClientRect();
    if (rect === undefined) return;
    setTooltip({
      left: Math.min(Math.max(rect.left + rect.width / 2, 100), window.innerWidth - 100),
      top: rect.top >= 56 ? rect.top - 8 : rect.bottom + 8,
      below: rect.top < 56,
    });
  };

  useEffect(() => {
    if (tooltip === null) return;
    const hideTooltip = () => { setTooltip(null); };
    window.addEventListener("scroll", hideTooltip, true);
    window.addEventListener("resize", hideTooltip);
    return () => {
      window.removeEventListener("scroll", hideTooltip, true);
      window.removeEventListener("resize", hideTooltip);
    };
  }, [tooltip]);

  return (
    <>
      <span
        ref={anchor}
        className={classNames}
        data-tone={tone}
        onMouseEnter={showTooltip}
        onMouseLeave={() => { setTooltip(null); }}
        onFocus={showTooltip}
        onBlur={() => { setTooltip(null); }}
      >
        <IconButton
          {...rest}
          appearance={appearance}
          size={size}
          screen={screen}
          icon={icon}
          aria-label={label}
        />
      </span>
      {tooltip === null || typeof document === "undefined"
        ? null
        : createPortal(
            <span
              role="tooltip"
              className={styles.actionTooltip}
              data-placement={tooltip.below ? "below" : "above"}
              style={{ left: tooltip.left, top: tooltip.top }}
              dir="rtl"
            >
              {label}
            </span>,
            document.body,
          )}
    </>
  );
}
