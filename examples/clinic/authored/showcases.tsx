"use client";

import { useState } from "react";
import { PatientQueueBoard, TimeSlotSelector } from "@/design-system/patterns";
import type { Showcase } from "./page";

const rows = [
  { id: "visit-1", label: "مراجعهٔ نمونه ۱", time: "۰۹:۰۰", waiting: true },
  { id: "visit-2", label: "مراجعهٔ نمونه ۲", time: "۰۹:۳۰", waiting: false },
];
const slots = [
  { id: "0900", time: "۰۹:۰۰", booked: false },
  { id: "0930", time: "۰۹:۳۰", booked: true },
  { id: "1000", time: "۱۰:۰۰", booked: false },
];
const day = "شنبه ۲۱ آذر";

function TimeSlotDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("0900");
  return <TimeSlotSelector day={day} slots={slots} state="default" selectedId={selectedId} onSelect={setSelectedId} />;
}

export const showcases = [
  {
    id: "patient-queue",
    title: "صف پذیرش بیمار",
    states: {
      default: <PatientQueueBoard rows={rows} state="default" onAction={(action, ids) => {
        const label = action === "sms-preview" ? "پیش‌نمایش پیامک" : "پیش‌نمایش لغو";
        return `${label} برای ${ids.length.toLocaleString("fa-IR")} مراجعه آماده شد.`;
      }} />,
      loading: <PatientQueueBoard rows={[]} state="loading" onAction={() => ""} />,
      empty: <PatientQueueBoard rows={[]} state="empty" onAction={() => ""} />,
      error: <PatientQueueBoard rows={[]} state="error" onAction={() => ""} />,
    },
  },
  {
    id: "time-slot-selector",
    title: "انتخاب ساعت نوبت",
    states: {
      default: <TimeSlotDemo />,
      loading: <TimeSlotSelector day={day} slots={[]} state="loading" selectedId={null} onSelect={() => {}} />,
      empty: <TimeSlotSelector day={day} slots={[]} state="empty" selectedId={null} onSelect={() => {}} />,
      error: <TimeSlotSelector day={day} slots={[]} state="error" selectedId={null} onSelect={() => {}} />,
    },
  },
] satisfies Showcase[];
