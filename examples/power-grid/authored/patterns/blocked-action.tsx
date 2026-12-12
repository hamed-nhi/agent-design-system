"use client";
import { Button, CheckboxField, StatusBadge } from "@/design-system";
import { PatternFeedback, type PatternProps } from "./records";
import type { ReactNode } from "react";
import styles from "./patterns.module.css";

export function BlockedAction({ state, copy, onRetry, blockers, label, actionLabel, checklist }: PatternProps & {
  blockers: readonly ReactNode[]; label: string; actionLabel: string; checklist: readonly string[];
}) {
  if (state !== "default") return <PatternFeedback {...{state,copy,onRetry}} />;
  return <div className={styles.blockedPanel}>
    <h4>{label}</h4>
    <StatusBadge tone={blockers.length ? "danger" : "success"}>{blockers.length ? "اقدام قفل است" : "مانعی ثبت نشده است"}</StatusBadge>
    <ul className={styles.blockedList}>{blockers.map((item,index)=><li key={index}>{item}</li>)}</ul>
    <div className={styles.blockedChecklist}>{checklist.map(item=><CheckboxField key={item} label={item} disabled />)}</div>
    <Button disabled={blockers.length > 0}>{actionLabel}</Button>
  </div>;
}
