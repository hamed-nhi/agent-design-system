import type { InputHTMLAttributes } from "react";

import styles from "./radio.module.css";

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function Radio({ className, disabled, ...rest }: RadioProps) {
  const classNames = className ? `${styles.radio ?? ""} ${className}` : styles.radio;

  return <input {...rest} type="radio" className={classNames} disabled={disabled} />;
}
