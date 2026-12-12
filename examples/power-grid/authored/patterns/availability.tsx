"use client";

import type { ReactNode } from "react";
import { Button, Card, StatusBadge, type StatusTone } from "@/design-system";
import { PatternFeedback, type PatternProps } from "./records";
import styles from "./availability.module.css";

export function AvailabilityCard({ state, copy, onRetry, title, status, tone, message, contact, action }: PatternProps & {
  title: ReactNode;
  status: string;
  tone: StatusTone;
  message?: ReactNode;
  contact?: { href: string; label: string };
  action: { label: string; disabled: boolean; onClick: () => void };
}) {
  if (state !== "default") return <PatternFeedback {...{ state, copy, onRetry }} />;
  return <Card appearance="plain"><div className={styles.card}>
    <h4>{title}</h4>
    <div><StatusBadge tone={tone}>{status}</StatusBadge></div>
    {message && <p>{message}</p>}
    <Button disabled={action.disabled} onClick={action.onClick}>{action.label}</Button>
    {contact && <Button appearance="text" onClick={() => window.location.assign(contact.href)}>{contact.label}</Button>}
  </div></Card>;
}

export function BatchReview<T>({ included, excluded, renderItem, labels, onConfirm }: {
  included: readonly T[];
  excluded: readonly T[];
  renderItem: (item: T) => ReactNode;
  labels: { included: string; excluded: string; confirm: string };
  onConfirm: (included: readonly T[]) => void;
}) {
  return <section className={styles.card} aria-label={labels.confirm}>
    <div><h4>{labels.included} ({included.length.toLocaleString("fa-IR")})</h4>
      {included.length > 0 && <ul>{included.map(renderItem)}</ul>}</div>
    <div><h4>{labels.excluded} ({excluded.length.toLocaleString("fa-IR")})</h4>
      {excluded.length > 0 && <ul>{excluded.map(renderItem)}</ul>}</div>
    <Button disabled={!included.length} onClick={() => onConfirm(included)}>{labels.confirm}</Button>
  </section>;
}
