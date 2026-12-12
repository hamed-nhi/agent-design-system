"use client";

import { BulkReferral, QueueTable } from "@/design-system/patterns";
import type { Showcase } from "./page";

const rows = [
  { id: "permit-a", title: "مجوز تأسیس مرکز", pending: true },
  { id: "permit-b", title: "تمدید پروانه", pending: false },
];

export const showcases = [
  {
    id: "queue-table",
    title: "جدول فیلترپذیر صف",
    states: {
      default: <QueueTable rows={rows} state="default" />,
      loading: <QueueTable rows={[]} state="loading" />,
      empty: <QueueTable rows={[]} state="empty" />,
      error: <QueueTable rows={[]} state="error" />,
    },
  },
  {
    id: "bulk-referral",
    title: "ارجاع گروهی",
    states: {
      default: <BulkReferral rows={rows} state="default" onRefer={(ids) => ids.filter((id) => id === "permit-b")} />,
      loading: <BulkReferral rows={[]} state="loading" onRefer={() => []} />,
      empty: <BulkReferral rows={[]} state="empty" onRefer={() => []} />,
      error: <BulkReferral rows={[]} state="error" onRefer={() => []} />,
    },
  },
] satisfies Showcase[];
