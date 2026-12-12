interface SliderSunIconProps {
  className?: string;
}

/* Geometry from Figma instance 2078:85438 (vuesax/linear/sun on Slider). */
export function SliderSunIcon({ className }: SliderSunIconProps) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8 12.3333C10.3932 12.3333 12.3333 10.3932 12.3333 8C12.3333 5.60677 10.3932 3.66667 8 3.66667C5.60677 3.66667 3.66667 5.60677 3.66667 8C3.66667 10.3932 5.60677 12.3333 8 12.3333Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.76 12.76L12.6733 12.6733M12.6733 3.32667L12.76 3.24M3.24 12.76L3.32667 12.6733M8 1.38667V1.33333M8 14.6667V14.6133M1.38667 8H1.33333M14.6667 8H14.6133M3.32667 3.32667L3.24 3.24"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
