interface IconProps {
  className?: string;
}

/* Geometry from Guide clear 2078:95912. */
export function GuideClearIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M22 11.2086L20.7914 10L16 14.7914L11.2086 10L10 11.2086L14.7914 16L10 20.7914L11.2086 22L16 17.2086L20.7914 22L22 20.7914L17.2086 16L22 11.2086Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* Union from Frame 17 Property 1=lef 2078:95890. */
export function HintBubbleLeftShape({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 148 35"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M129.691 0C134.109 0 137.691 3.58172 137.691 8V8.22168L147.672 17.2588C148.11 17.6558 148.109 18.3443 147.671 18.7412L137.65 27.8145C137.241 31.8502 133.834 35 129.691 35H8.00014C3.58186 35 0.000137353 31.4183 0.000137329 27V8C0.000137329 3.58172 3.58186 7.15721e-08 8.00014 0H129.691Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* Union from Frame 17 Property 1=right 2078:95898. */
export function HintBubbleRightShape({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 148 35"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M140 0C144.418 0 148 3.58172 148 8V27C148 31.4183 144.418 35 140 35H19.1164C15.2959 35 12.1024 32.3215 11.3078 28.7402L0.326371 18.7393C-0.10879 18.3426 -0.108791 17.6574 0.326371 17.2607L11.1398 7.41211C11.4409 3.2684 14.8959 0 19.1164 0H140Z"
        fill="currentColor"
      />
    </svg>
  );
}
