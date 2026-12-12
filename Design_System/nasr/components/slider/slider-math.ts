export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  if (max <= min) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

export function ratioPercent(value: number, min: number, max: number): number {
  if (max <= min) {
    return value >= max ? 100 : 0;
  }
  return ((clampNumber(value, min, max) - min) / (max - min)) * 100;
}

export function formatFaPercent(value: number, min: number, max: number): string {
  return `${Math.round(ratioPercent(value, min, max)).toLocaleString("fa-IR")}٪`;
}

export function formatFaNumber(value: number): string {
  return value.toLocaleString("fa-IR");
}
