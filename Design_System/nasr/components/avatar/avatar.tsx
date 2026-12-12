import type { HTMLAttributes, ReactNode } from "react";

import { LinearUser } from "../../icons/internal";
import styles from "./avatar.module.css";


export type AvatarAppearance = "image" | "placeholder" | "letter" | "icon";
export type AvatarSize = "small" | "medium" | "large";
export type AvatarScreen = "desktop" | "mobile";

type AvatarShared = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  size?: AvatarSize;
  screen?: AvatarScreen;
};

export type AvatarImageProps = AvatarShared & {
  appearance: "image";
  src: string;
  alt?: string;
};

export type AvatarPlaceholderProps = AvatarShared & {
  appearance?: "placeholder";
  label?: string;
};

export type AvatarLetterProps = AvatarShared & {
  appearance: "letter";
  letter: string;
  label?: string;
};

export type AvatarIconProps = AvatarShared & {
  appearance: "icon";
  icon?: ReactNode;
  label?: string;
};

export type AvatarProps =
  AvatarImageProps | AvatarPlaceholderProps | AvatarLetterProps | AvatarIconProps;

const AVATAR_OWN_KEYS = [
  "appearance",
  "size",
  "screen",
  "className",
  "src",
  "alt",
  "letter",
  "icon",
  "label",
] as const;

function htmlRest(props: AvatarProps): HTMLAttributes<HTMLSpanElement> {
  const rest = { ...props } as Record<string, unknown>;
  for (const key of AVATAR_OWN_KEYS) {
    Reflect.deleteProperty(rest, key);
  }
  return rest;
}

export function Avatar(props: AvatarProps) {
  const appearance = props.appearance ?? "placeholder";
  const size = props.size ?? "small";
  const screen = props.screen ?? "desktop";
  const classNames = props.className ? `${styles.root ?? ""} ${props.className}` : styles.root;

  let accessibleName: string | undefined;
  let face: ReactNode = null;

  if (props.appearance === "image") {
    face = (
      // Native img: Avatar is a design-system primitive, not a page image.
      // eslint-disable-next-line @next/next/no-img-element
      <img className={styles.photo} src={props.src} alt={props.alt ?? ""} />
    );
  } else if (props.appearance === "letter") {
    accessibleName = props.label ?? props.letter;
    face = <span className={styles.letter}>{props.letter}</span>;
  } else if (props.appearance === "icon") {
    accessibleName = props.label;
    face = <span className={styles.icon}>{props.icon ?? <LinearUser />}</span>;
  } else {
    accessibleName = props.label;
  }

  const named = Boolean(accessibleName);

  return (
    <span
      {...htmlRest(props)}
      className={classNames}
      data-appearance={appearance}
      data-size={size}
      data-screen={screen}
      role={named ? "img" : undefined}
      aria-label={named ? accessibleName : undefined}
      aria-hidden={named || appearance === "image" ? undefined : true}
    >
      <span className={styles.face}>{face}</span>
      <span className={styles.innerRing} aria-hidden="true" />
    </span>
  );
}
