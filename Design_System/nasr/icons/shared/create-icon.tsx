import type { ReactNode } from "react";

import type { IconComponent, IconProps } from "./icon-props";

interface CreateIconOptions {
  displayName: string;
  viewBox: string;
  children: ReactNode;
}

const DEFAULT_SIZE = 24;

export function createIcon({ displayName, viewBox, children }: CreateIconOptions): IconComponent {
  function Icon({ size = DEFAULT_SIZE, className, title, "aria-hidden": ariaHidden }: IconProps) {
    const labelled = Boolean(title);
    const hidden = labelled ? false : (ariaHidden ?? true);

    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden={hidden ? true : undefined}
        focusable="false"
        role={labelled ? "img" : undefined}
      >
        {title ? <title>{title}</title> : null}
        {children}
      </svg>
    );
  }

  Icon.displayName = displayName;
  return Icon;
}
