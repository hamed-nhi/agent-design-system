"use client";

import { useState } from "react";
import { Badge, Button, Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/design-system";
import styles from "./licensing.module.css";

export type PatternState = "default" | "loading" | "empty" | "error";
export type LicensingRow = { id: string; title: string; pending: boolean };
type Props = { rows: LicensingRow[]; state: PatternState };

function Feedback({ state }: { state: Exclude<PatternState, "default"> }) {
  const messages = { loading: "در حال دریافت درخواست‌ها…", empty: "درخواستی برای نمایش وجود ندارد.", error: "دریافت درخواست‌ها انجام نشد." };
  return <p role={state === "error" ? "alert" : "status"}>{messages[state]}</p>;
}

export function QueueTable({ rows, state }: Props) {
  const [pendingOnly, setPendingOnly] = useState(false);
  if (state !== "default") return <Feedback state={state} />;
  const visible = rows.filter((row) => !pendingOnly || row.pending);
  return <div className={styles.stack}>
    <Button aria-pressed={pendingOnly} onClick={() => setPendingOnly(!pendingOnly)}>فقط در انتظار بررسی</Button>
    {visible.length ? <Table><TableHeader><TableRow><TableHead>درخواست</TableHead><TableHead>وضعیت</TableHead></TableRow></TableHeader>
      <TableBody>{visible.map((row) => <TableRow key={row.id}><TableCell>{row.title}</TableCell>
        <TableCell><Badge type={row.pending ? "warning" : "success"}>{row.pending ? "در انتظار بررسی" : "بررسی شده"}</Badge></TableCell>
      </TableRow>)}</TableBody></Table> : <Feedback state="empty" />}
  </div>;
}

export function BulkReferral({ rows, state, onRefer }: Props & { onRefer: (ids: string[]) => string[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  if (state !== "default") return <Feedback state={state} />;
  return <div className={styles.stack}>
    {rows.map(({ id, title }) => <label key={id} className={styles.select}>
      <Checkbox checked={selected.includes(id)} onChange={(event) => {
        setSelected(event.target.checked ? [...selected, id] : selected.filter((item) => item !== id));
      }} />
      {title}
    </label>)}
    <Button disabled={!selected.length} onClick={() => {
      const failed = onRefer(selected);
      setMessage(`ارجاع موفق: ${selected.length - failed.length}، ناموفق: ${failed.length}`);
      setSelected(failed);
    }}>ارجاع انتخاب‌ها</Button>
    {message && <p role="status">{message}</p>}
  </div>;
}
