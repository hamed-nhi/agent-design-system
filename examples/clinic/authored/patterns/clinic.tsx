"use client";

import { useState } from "react";
import { Badge, Button, Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/design-system";
import styles from "./clinic.module.css";

export type ClinicState = "default" | "loading" | "empty" | "error";
export type PatientQueueRow = { id: string; label: string; time: string; waiting: boolean };
export type QueueAction = "sms-preview" | "cancel";
export type TimeSlot = { id: string; time: string; booked: boolean };

function Feedback({ state }: { state: Exclude<ClinicState, "default"> }) {
  const messages = { loading: "در حال دریافت اطلاعات…", empty: "موردی برای نمایش وجود ندارد.", error: "دریافت اطلاعات انجام نشد." };
  return <p role={state === "error" ? "alert" : "status"}>{messages[state]}</p>;
}

export function PatientQueueBoard({ rows, state, onAction }: {
  rows: PatientQueueRow[];
  state: ClinicState;
  onAction: (action: QueueAction, selectedIds: string[]) => string;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState("");
  if (state !== "default") return <Feedback state={state} />;
  if (!rows.length) return <Feedback state="empty" />;

  const activeSelection = rows.filter(({ id }) => selected.includes(id)).map(({ id }) => id);
  return (
    <div className={styles.stack}>
      <div role="group" aria-label="عملیات گروهی" className={styles.actions}>
        <Button disabled={!activeSelection.length} onClick={() => setResult(onAction("sms-preview", activeSelection))}>
          پیش‌نمایش پیامک
        </Button>
        <Button disabled={!activeSelection.length} onClick={() => setResult(onAction("cancel", activeSelection))}>
          لغو گروهی
        </Button>
        <span>تعداد انتخاب‌ها {activeSelection.length.toLocaleString("fa-IR")}</span>
      </div>
      <Table>
        <TableHeader>
          <TableRow><TableHead>انتخاب</TableHead><TableHead>مراجعه</TableHead><TableHead>زمان</TableHead><TableHead>وضعیت</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ id, label, time, waiting }) => (
            <TableRow key={id}>
              <TableCell>
                <Checkbox aria-label={`انتخاب ${label}`} checked={selected.includes(id)} onChange={(event) => {
                  const checked = event.target.checked;
                  setSelected((previous) => checked ? [...previous, id] : previous.filter((item) => item !== id));
                  setResult("");
                }} />
              </TableCell>
              <TableCell>{label}</TableCell>
              <TableCell>{time}</TableCell>
              <TableCell><Badge type={waiting ? "warning" : "success"}>{waiting ? "در انتظار" : "پذیرش شده"}</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div role="status">{result}</div>
    </div>
  );
}

export function TimeSlotSelector({ day, slots, state, selectedId, onSelect }: {
  day: string;
  slots: TimeSlot[];
  state: ClinicState;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (state !== "default") return <Feedback state={state} />;
  if (!slots.length) return <Feedback state="empty" />;

  return (
    <fieldset className={styles.day}>
      <legend>{day}</legend>
      <div className={styles.actions}>
        {slots.map(({ id, time, booked }) => {
          const selected = id === selectedId && !booked;
          return (
            <Button key={id} disabled={booked} aria-pressed={selected} className={selected ? styles.selected : undefined} onClick={() => onSelect(id)}>
              {time} · {booked ? "رزروشده" : selected ? "انتخاب‌شده" : "آزاد"}
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}
