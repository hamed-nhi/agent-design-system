/**
 * In-repo icon infrastructure. This module is not a package export.
 *
 * `createIcon` exists to wrap generated Design System glyphs. It is not a
 * public consumer API until a licensed public icon library exists.
 *
 * This barrel intentionally does not re-export Vuesax-derived glyphs.
 * Those copies are license-gated and live under `icons/internal/`.
 *
 * Do not add a runtime string registry such as `<Icon name="add" />`.
 */
export { createIcon } from "./shared/create-icon";
export type { IconComponent, IconProps } from "./shared/icon-props";
