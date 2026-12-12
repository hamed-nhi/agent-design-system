import type { HTMLAttributes, ReactNode } from "react";

import { Button } from "../button";
import { LinearArrowLeft, LinearArrowRight } from "../../icons/internal";
import styles from "./pagination.module.css";

export type PaginationScreen = "desktop" | "mobile";

export type PaginationProps = HTMLAttributes<HTMLElement> & {
  screen?: PaginationScreen;
  previousLabel?: ReactNode;
  nextLabel?: ReactNode;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  children: ReactNode;
};

export function Pagination({
  screen = "desktop",
  previousLabel = "صفحه قبل",
  nextLabel = "صفحه بعد",
  previousDisabled,
  nextDisabled,
  onPrevious,
  onNext,
  className,
  children,
  ...rest
}: PaginationProps) {
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const buttonSize = "small";

  return (
    <nav {...rest} className={classNames} data-screen={screen}>
      <Button
        type="button"
        appearance="text"
        size={buttonSize}
        screen={screen}
        data-pagination-arrow="previous"
        startIcon={<LinearArrowRight className={styles.arrow} />}
        disabled={previousDisabled}
        onClick={onPrevious}
      >
        {previousLabel}
      </Button>
      <div className={styles.pages}>{children}</div>
      <Button
        type="button"
        appearance="text"
        size={buttonSize}
        screen={screen}
        data-pagination-arrow="next"
        endIcon={<LinearArrowLeft className={styles.arrow} />}
        disabled={nextDisabled}
        onClick={onNext}
      >
        {nextLabel}
      </Button>
    </nav>
  );
}

export function PaginationEllipsis({ className }: { className?: string }) {
  const classNames = className ? `${styles.ellipsis ?? ""} ${className}` : styles.ellipsis;

  return (
    <span className={classNames} aria-hidden="true">
      <span className={styles.ellipsisDot} />
      <span className={styles.ellipsisDot} />
      <span className={styles.ellipsisDot} />
    </span>
  );
}
