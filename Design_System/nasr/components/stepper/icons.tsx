interface IconProps {
  className?: string;
}

/* Geometry from Stepper done check 2078:96189. */
export function StepperCheck({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="12"
      height="9"
      viewBox="0 0 12.2578 8.66344"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0.75 4.33172L4.33172 7.91344L11.5078 0.75"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
