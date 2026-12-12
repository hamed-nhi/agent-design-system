"use client";
import { Button, CheckboxField, StatusBadge } from "@/design-system";
import { PatternFeedback, type PatternProps } from "./records";
import type { ReactNode } from "react";

export function BlockedAction({ state, copy, onRetry, blockers, label, actionLabel, checklist }: PatternProps & {
  blockers: readonly ReactNode[]; label: string; actionLabel: string; checklist: readonly string[];
}) {
  if (state !== "default") return <PatternFeedback {...{state,copy,onRetry}} />;
  return <div><h4>{label}</h4>
    <StatusBadge tone={blockers.length ? "danger" : "success"}>{blockers.length ? "اقدام قفل است" : "مانعی ثبت نشده است"}</StatusBadge>
    <ul>{blockers.map((item,index)=><li key={index}>{item}</li>)}</ul>
    {checklist.map(item=><div key={item}><CheckboxField label={item} disabled /></div>)}
    <Button disabled={blockers.length > 0}>{actionLabel}</Button>
  </div>;
}
