import styles from "./required-mark.module.css";

/**
 * The asterisk after the label of a required field. Screen readers skip it; the control itself carries
 * `aria-required`. Every labelled field of the panel uses this one mark.
 */
export function RequiredMark() {
  return (
    <span className={styles.mark} aria-hidden="true">
      *
    </span>
  );
}
