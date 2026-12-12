import type { ReactElement } from "react";

export interface IconProps {
  size?: number | string;
  className?: string;
  title?: string;
  "aria-hidden"?: boolean;
}

export type IconComponent = (props: IconProps) => ReactElement;
