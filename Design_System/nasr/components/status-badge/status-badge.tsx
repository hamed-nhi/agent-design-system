import { Badge, type BadgeProps } from "../badge";

const variants = {
  neutral: { type: "inverse", mark: "•" },
  info: { type: "primary", mark: "ⓘ" },
  success: { type: "success", mark: "✓" },
  warning: { type: "warning", mark: "⚠" },
  danger: { type: "error", mark: "!" },
} as const;

export type StatusTone = keyof typeof variants;
export type StatusBadgeProps = Pick<BadgeProps, "children" | "screen"> & { tone: StatusTone };

export function StatusBadge({ tone, children, screen }: StatusBadgeProps) {
  const { type, mark } = variants[tone];
  return (
    <Badge type={type} screen={screen} priority="secondary" icon={<span aria-hidden>{mark}</span>}>
      {children}
    </Badge>
  );
}
