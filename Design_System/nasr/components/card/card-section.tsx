import { useId } from "react";
import type { HTMLAttributes, ReactNode } from "react";

import styles from "./card-section.module.css";

export type CardSectionProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
};

export function CardSection({
  title,
  description,
  icon,
  action,
  children,
  className,
  ...rest
}: CardSectionProps) {
  const titleId = useId();
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;

  return (
    <section {...rest} className={classNames} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <div className={styles.titleRow}>
            {icon ? (
              <span className={styles.icon} aria-hidden="true">
                {icon}
              </span>
            ) : null}
            <span id={titleId} className={styles.title}>
              {title}
            </span>
          </div>
          {description ? <span className={styles.description}>{description}</span> : null}
        </div>
        {action ? <div className={styles.action}>{action}</div> : null}
      </header>
      {children ? <div className={styles.items}>{children}</div> : null}
    </section>
  );
}
