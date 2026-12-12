interface CheckboxCheckProps {
  className?: string;
}

/* Geometry from Figma vector 2078:85333 exported from Checked=checked, State=enable.
   The committed SVG keeps the exported white stroke. Color at runtime is currentColor. */
export function CheckboxCheck({ className }: CheckboxCheckProps) {
  return (
    <svg
      className={className}
      width="10"
      height="7.16"
      viewBox="0 0 10 7.16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0.75 3.58L3.58 6.41L9.25 0.75"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
