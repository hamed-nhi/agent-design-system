"use client";

import { ClaimTimeline, DocumentReadiness, InsuranceHistory } from "@/design-system/patterns";
import type { DocumentItem, HistoryRow, InsuranceState, TimelineStep } from "@/design-system/patterns";
import type { Showcase } from "./page";

const years = [1405, 1404];
const rows: HistoryRow[] = [
  { id: "1405-07", year: 1405, month: "مهر", employer: "کارگاه نمونهٔ آوا", days: 30, needsReview: false },
  { id: "1405-06", year: 1405, month: "شهریور", employer: "کارگاه نمونهٔ آوا", days: 15, needsReview: true },
  { id: "1405-05", year: 1405, month: "مرداد", employer: "کارگاه نمونهٔ آوا", days: 31, needsReview: false },
  { id: "1404-12", year: 1404, month: "اسفند", employer: "کارگاه نمونهٔ سپهر", days: 29, needsReview: false },
];
const steps: TimelineStep[] = [
  { id: "received", title: "دریافت درخواست", status: "done", date: "۱۰ آذر ۱۴۰۵", description: "درخواست آزمایشی برای بررسی سابقهٔ شهریور دریافت شد." },
  { id: "review", title: "بررسی مغایرت", status: "current", date: "۱۳ آذر ۱۴۰۵", description: "گزارش سابقه در حال بررسی است. اگر مدرک تکمیلی لازم باشد، در همین بخش نمایش داده می‌شود." },
  { id: "resolved", title: "اعلام نتیجه", status: "next", description: "نتیجه پس از پایان بررسی در این گام دیده می‌شود." },
];
const documents: DocumentItem[] = [
  { id: "history", title: "گزارش سابقهٔ ماه مورد اعتراض", description: "نمونهٔ گزارش سوابق همان ماه", required: true },
  { id: "evidence", title: "مدرک پشتیبان سابقه", description: "نمونهٔ سندی که دورهٔ همکاری را مشخص کند", required: true },
  { id: "notes", title: "توضیح تکمیلی", description: "در صورت وجود نکته‌ای برای توضیح مغایرت", required: false },
];

const history = (state: InsuranceState, onRetry?: () => void) => (
  <InsuranceHistory rows={rows} years={years} state={state} onRetry={onRetry} />
);
const timeline = (state: InsuranceState, onRetry?: () => void) => (
  <ClaimTimeline steps={steps} state={state} onRetry={onRetry} />
);
const readiness = (state: InsuranceState, onRetry?: () => void) => (
  <DocumentReadiness items={documents} state={state} onRetry={onRetry}
    onPreview={(ids) => `پیش‌نمایش آزمایشی با ${ids.length.toLocaleString("fa-IR")} مدرک آماده شد.`} />
);

export const showcases = [
  {
    id: "insurance-history",
    title: "سوابق بیمه با فیلتر سال و مغایرت",
    states: { default: history("default"), loading: history("loading"), empty: history("empty"), error: retry => history("error", retry) },
  },
  {
    id: "claim-timeline",
    title: "مسیر پیگیری مغایرت سابقه",
    states: { default: timeline("default"), loading: timeline("loading"), empty: timeline("empty"), error: retry => timeline("error", retry) },
  },
  {
    id: "document-readiness",
    title: "چک‌لیست آمادگی مدارک",
    states: { default: readiness("default"), loading: readiness("loading"), empty: readiness("empty"), error: retry => readiness("error", retry) },
  },
] satisfies Showcase[];
