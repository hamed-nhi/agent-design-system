import type { HTMLAttributes, ReactNode } from "react";

import styles from "./card.module.css";

export type CardAppearance = "media" | "plain";
export type CardOrientation = "vertical" | "horizontal";
export type CardScreen = "desktop" | "mobile";

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  appearance?: CardAppearance;
  orientation?: CardOrientation;
  screen?: CardScreen;
  media?: ReactNode;
  badge?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  startMeta?: ReactNode;
  endMeta?: ReactNode;
  children?: ReactNode;
};

export function Card({
  appearance = "media",
  orientation = "vertical",
  screen = "desktop",
  media,
  badge,
  title,
  description,
  startMeta,
  endMeta,
  children,
  className,
  ...rest
}: CardProps) {
  const classNames = className ? `${styles.root ?? ""} ${className}` : styles.root;
  const hasMeta = Boolean(startMeta) || Boolean(endMeta);

  const copy = (
    <div className={styles.content}>
      {title || badge ? (
        <div className={styles.heading}>
          {title ? <span className={styles.title}>{title}</span> : null}
          {badge}
        </div>
      ) : null}
      {description ? <span className={styles.description}>{description}</span> : null}
    </div>
  );

  const footer = hasMeta ? (
    <>
      <div className={styles.divider} />
      <div className={styles.meta}>
        {startMeta ? <span className={styles.metaItem}>{startMeta}</span> : null}
        {startMeta && endMeta ? <span className={styles.dot} aria-hidden="true" /> : null}
        {endMeta ? <span className={styles.metaItem}>{endMeta}</span> : null}
      </div>
    </>
  ) : null;

  return (
    <div
      {...rest}
      className={classNames}
      data-appearance={appearance}
      data-orientation={orientation}
      data-screen={screen}
    >
      {appearance === "plain" ? (
        <div className={styles.plain}>{children}</div>
      ) : (
        <div className={styles.body}>
          <div className={styles.main}>
            {orientation === "vertical" && media ? (
              <div className={styles.media}>{media}</div>
            ) : null}
            {copy}
            {orientation === "horizontal" ? footer : null}
          </div>
          {orientation === "horizontal" && media ? (
            <div className={styles.media}>{media}</div>
          ) : null}
          {orientation === "vertical" ? footer : null}
        </div>
      )}
    </div>
  );
}
