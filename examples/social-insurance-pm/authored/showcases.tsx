"use client";

import { useState, type ReactNode } from "react";
import {Choice} from "@/design-system/patterns/choice";
import styles from "@/design-system/patterns/patterns.module.css";
import { Checkbox, StatusBadge, Button, FileItem } from "@/design-system";
import { AttachmentChecklist, DualNoteComposer, PrefillReviewForm, RecordDetails, RecordTable, SearchableQueue, StatusTimeline } from "@/design-system/patterns";
import type { Column, NoteDraft, PatternState } from "@/design-system/patterns";
import type { Showcase } from "./page";

type History = { id: string; year: number; month: string; employer: string; days: number; discrepancy: boolean };
type IntakeValues = { period: string; employer: string; explanation: string };
const blankIntake = { period: "", employer: "", explanation: "" };
const number = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const rows: History[] = [
  { id: "1405-07", year: 1405, month: "مهر", employer: "کارگاه نمونهٔ آوا", days: 30, discrepancy: false },
  { id: "1405-06", year: 1405, month: "شهریور", employer: "کارگاه نمونهٔ آوا", days: 15, discrepancy: true },
  { id: "1405-05", year: 1405, month: "مرداد", employer: "کارگاه نمونهٔ آوا", days: 31, discrepancy: false },
  { id: "1404-12", year: 1404, month: "اسفند", employer: "کارگاه نمونهٔ سپهر", days: 29, discrepancy: false },
];
const attachmentItems = [
  { id: "history", label: "گزارش سابقهٔ ماه مورد اعتراض", required: true, fileName: "sample-history.pdf" },
  { id: "evidence", label: "مدرک پشتیبان سابقه", required: true, fileName: "sample-evidence.pdf" },
  { id: "notes", label: "توضیح تکمیلی", required: false, fileName: "sample-note.png" },
].map((item) => ({ ...item, badge: <StatusBadge tone={item.required ? "info" : "neutral"}>{item.required ? "ضروری" : "اختیاری"}</StatusBadge> }));

const statuses = {
  open: { title: "باز", color: "info" },
  documents: { title: "منتظر تکمیل مدارک", color: "warning" },
  closed: { title: "مختومه", color: "success" },
} as const;
type ReviewCase = {
  code: string; topic: string; applicant: string; date: string; dateOrder: number;
  status: keyof typeof statuses; description: string; documents: { name: string; accepted: boolean }[]; internalNote?: string;
};
const cases: ReviewCase[] = [
  { code: "B-1042", topic: "مغایرت سابقهٔ شهریور", applicant: "بیمه‌شدهٔ نمونه ۱", date: "۱۰ آذر ۱۴۰۵", dateOrder: 14050910,
    status: "open", description: "۱۵ روز سابقه در گزارش ثبت شده و تعداد روزهای ماه مورد اعتراض است.",
    documents: [{ name: "sample-history.pdf", accepted: true }, { name: "sample-evidence.pdf", accepted: false }],
    internalNote: "مقایسهٔ روزهای سابقه با گزارش نمونه در نوبت بررسی است." },
  { code: "B-1047", topic: "سابقهٔ ثبت‌نشده", applicant: "بیمه‌شدهٔ نمونه ۲", date: "۱۲ آذر ۱۴۰۵", dateOrder: 14050912,
    status: "open", description: "سابقهٔ یک ماه در فهرست دیده نمی‌شود.", documents: [] },
  { code: "B-1049", topic: "تکمیل مدرک پشتیبان", applicant: "بیمه‌شدهٔ نمونه ۳", date: "۱۳ آذر ۱۴۰۵", dateOrder: 14050913,
    status: "documents", description: "در انتظار دریافت نمونهٔ مدرک پشتیبان.", documents: [{ name: "sample-history-3.pdf", accepted: true }] },
];
const outcomes = [
  { value: "supplement", label: "درخواست تکمیل مدارک" },
  { value: "accept", label: "تأیید" },
  { value: "reject", label: "رد درخواست" },
];

const copy = (subject: string) => ({
  loading: `در حال دریافت ${subject}…`, empty: `هیچ موردی برای ${subject} وجود ندارد.`,
  error: `دریافت ${subject} انجام نشد.`, retry: "تلاش دوباره",
});
const badge = (status: ReviewCase["status"]) => <StatusBadge tone={statuses[status].color}>{statuses[status].title}</StatusBadge>;

function Summary({ entries }: { entries: [string, string][] }) {
  return <dl className={styles.detailGrid}>{entries.map(([label, value]) => <div key={label}><dt><strong>{label}</strong></dt><dd>{value}</dd></div>)}</dl>;
}

function intake(state: PatternState, onRetry?: () => void, initialValues = blankIntake, key?: number) {
  return <PrefillReviewForm<IntakeValues> key={key} state={state} copy={copy("فرم مغایرت")} onRetry={onRetry} initialValues={initialValues}
    fields={[
      { name: "period", label: "ماه و سال سابقه", placeholder: "مثلاً شهریور ۱۴۰۵", required: true },
      { name: "employer", label: "نام کارگاه", required: true },
      { name: "explanation", label: "توضیح مغایرت", multiline: true, required: true },
    ]}
    labels={{ steps: "مراحل ثبت مغایرت", edit: "اطلاعات مغایرت", review: "مرور و ثبت", next: "مرور درخواست", back: "بازگشت و ویرایش", submit: "ثبت درخواست آموزشی" }}
    validate={(values) => Object.fromEntries(Object.entries(values).filter(([, value]) => !value.trim()).map(([name]) => [name, "این مورد را وارد کنید."]))}
    renderReview={({ period, employer, explanation }) => <><h4>خلاصهٔ درخواست</h4><Summary entries={[["دوره", period], ["کارگاه", employer], ["شرح", explanation]]} /></>}
    confirmation="درخواست آموزشی ثبت شد." />;
}

function HistoryScenario({ state, onRetry }: { state: PatternState; onRetry?: () => void }) {
  const [year, setYear] = useState(1405);
  const [onlyDiscrepancies, setOnlyDiscrepancies] = useState(false);
  const [selection, setSelection] = useState<{ revision: number; initial: IntakeValues }>();
  const start = (item?: History) => setSelection((previous) => ({
    revision: (previous?.revision ?? 0) + 1,
    initial: item ? { period: `${item.month} ${number.format(item.year)}`, employer: item.employer, explanation: "" } : blankIntake,
  }));
  const columns: Column<History>[] = [
    { id: "month", heading: "ماه", render: (item) => item.month },
    { id: "employer", heading: "کارگاه", render: (item) => item.employer },
    { id: "days", heading: "روز بیمه", render: (item) => number.format(item.days) },
    { id: "status", heading: "وضعیت", render: (item) => <StatusBadge tone={item.discrepancy ? "warning" : "success"}>{item.discrepancy ? "نیازمند بررسی" : "ثبت‌شده"}</StatusBadge> },
    { id: "action", heading: "اقدام", render: (item) => <Button appearance="outlined" aria-label={`گزارش مغایرت ${item.month}`} onClick={() => start(item)}>گزارش مغایرت</Button> },
  ];
  return <>
    <RecordTable state={state} copy={copy("سوابق بیمه")} onRetry={onRetry} label="جدول سوابق بیمه" columns={columns} getKey={(item) => item.id}
      items={rows.filter((item) => item.year === year && (!onlyDiscrepancies || item.discrepancy))} renderSummary={(count) => `${number.format(count)} ماه قابل نمایش`}
      toolbar={<div className={styles.toolbar}>
        <Choice label="سال سابقه" value={String(year)} options={[1405,1404].map(y=>({value:String(y),label:number.format(y)}))} onChange={y=>setYear(Number(y))}/>
        <label className={styles.check}><Checkbox checked={onlyDiscrepancies} onChange={e=>setOnlyDiscrepancies(e.target.checked)}/> فقط موارد نیازمند بررسی</label>
        <Button size="medium" onClick={() => start()}>درخواست جدید</Button>
      </div>} />
    {selection && <><h4 tabIndex={-1} ref={(heading) => { heading?.focus(); }}>فرم درخواست مغایرت</h4>{intake("default", undefined, selection.initial, selection.revision)}</>}
  </>;
}

function timeline(state: PatternState, onRetry?: () => void) {
  return <StatusTimeline state={state} copy={copy("گام‌های رسیدگی")} onRetry={onRetry} items={[
    { id: "received", title: "دریافت درخواست", status: {tone:"success",label:"انجام‌شده"}, date: "۱۰ آذر ۱۴۰۵", details: <p>درخواست بررسی سابقهٔ شهریور دریافت شد.</p> },
    { id: "review", title: "تکمیل مدارک", status: {tone:"info",label:"گام جاری"}, date: "۱۳ آذر ۱۴۰۵", current: true,
      details: <p>برای ادامهٔ بررسی، گزارش ماه مورد اعتراض و یک مدرک پشتیبان لازم است.</p>,
      action: <Button appearance="outlined" onClick={()=>{window.location.hash="document-completion-title"}}>تکمیل مدارک درخواستی</Button> },
    { id: "resolved", title: "اعلام نتیجه", status: {tone:"neutral",label:"در انتظار"}, details: <p>نتیجه پس از بررسی مدارک در این بخش نمایش داده می‌شود.</p> },
  ]} />;
}

function completion(state: PatternState, onRetry?: () => void) {
  return <AttachmentChecklist state={state} copy={copy("مدارک تکمیلی")} onRetry={onRetry} items={attachmentItems} accept=".pdf,.png"
    validateFile={(file) => !/\.(pdf|png)$/i.test(file.name) || file.size > 5 * 1024 * 1024 ? "فایل PDF یا PNG با حجم حداکثر ۵ مگابایت انتخاب کنید." : undefined}
    renderItemAction={(item, select) => <div><Button appearance="outlined" onClick={() => {
      const sample = attachmentItems.find(({ id }) => id === item.id);
      if (sample) select(new File(["دادهٔ آموزشی"], sample.fileName));
    }}>استفاده از فایل نمونه</Button></div>}
    labels={{ choose: ({ label }) => `انتخاب فایل ${label}`, remove: ({ label }) => `حذف فایل ${label}`, selected: "آمادهٔ ارسال", submit: "ثبت تکمیل مدارک" }}
    renderProgress={(count, total) => `${number.format(count)} از ${number.format(total)} مدرک ضروری آماده است`}
    confirmation="تکمیل مدارک در نمونه ثبت شد." />;
}

function caseReview(state: PatternState, onRetry?: () => void, item = cases[0]) {
  return <RecordDetails state={state} copy={copy("پرونده")} onRetry={onRetry}
    header={<><strong>{item.topic}</strong><bdi>{item.code}</bdi>{badge(item.status)}</>} sections={[
      { id: "info", title: "اطلاعات درخواست", expanded: true, content: <Summary entries={[["درخواست‌دهنده", item.applicant], ["تاریخ دریافت", item.date], ["شرح", item.description]]} /> },
      { id: "files", title: "وضعیت مدارک", content: item.documents.length ? item.documents.map(({ name, accepted }) =>
        <FileItem key={name} fileName={name} status={accepted ? "uploaded" : "error"} statusLabel={accepted ? "پذیرفته‌شده" : "نیازمند بازبینی"} removeAriaLabel="حذف مدرک" />)
        : <p>مدرکی در این پرونده ثبت نشده است.</p> },
      { id: "private", title: "یادداشت داخلی کارشناس", content: <p>{item.internalNote || "هنوز یادداشت داخلی ثبت نشده است."}</p> },
    ]} />;
}

function outcome(state: PatternState, onRetry?: () => void, onSubmit?: (draft: NoteDraft) => void) {
  return <DualNoteComposer state={state} copy={copy("فرم نتیجه")} onRetry={onRetry} options={outcomes}
    labels={{ option: "نتیجهٔ بررسی", primary: "توضیح برای بیمه‌شده", secondary: "یادداشت داخلی کارشناس", secondaryHint: "این یادداشت در پیام بیمه‌شده نمایش داده نمی‌شود.", preview: "پیش‌نمایش نتیجه", back: "ویرایش نتیجه", submit: "ثبت نتیجهٔ آموزشی" }}
    primaryRequired={(option) => option !== "accept"}
    validate={({ option, primaryNote }) => option !== "accept" && !primaryNote.trim()
      ? { primaryNote: option === "reject" ? "دلیل رد را برای بیمه‌شده بنویسید." : "مدارک موردنیاز را مشخص کنید." } : {}}
    renderPreview={({ option, primaryNote, secondaryNote }) => <>
      <section><strong>آنچه بیمه‌شده می‌بیند</strong><p>{outcomes.find(({ value }) => value === option)?.label}</p><p>{primaryNote.trim() || "بررسی درخواست شما به پایان رسید."}</p></section>
      <section><strong>یادداشت داخلی کارشناس</strong><p>{secondaryNote.trim() || "یادداشتی ثبت نشده است."}</p></section>
    </>}
    confirmation="نتیجهٔ آموزشی ثبت شد." onSubmit={onSubmit} />;
}

function QueueScenario({ state, onRetry }: { state: PatternState; onRetry?: () => void }) {
  const [items, setItems] = useState(cases);
  const [selectedCode, setSelectedCode] = useState<string>();
  const selected = items.find(({ code }) => code === selectedCode);
  const columns: Column<ReviewCase>[] = [
    { id: "code", heading: "کد پیگیری", render: (item) => <bdi>{item.code}</bdi> },
    { id: "subject", heading: "موضوع", render: (item) => item.topic },
    { id: "date", heading: "تاریخ", render: (item) => item.date },
    { id: "status", heading: "وضعیت", render: (item) => badge(item.status) },
    { id: "open", heading: "اقدام", render: (item) =>
      <Button appearance="outlined" aria-label={`باز کردن پروندهٔ ${item.code}`} onClick={() => setSelectedCode(item.code)}>باز کردن پرونده</Button> },
  ];
  return <>
    <SearchableQueue state={state} copy={{ ...copy("صف بررسی"), empty: "پرونده‌ای با این فیلترها پیدا نشد." }} onRetry={onRetry}
      items={items} columns={columns} getKey={(item) => item.code} label="صف پرونده‌های بررسی" renderSummary={(count) => `${number.format(count)} پرونده`}
      search={{ label: "کد پیگیری", actionLabel: "اعمال جست‌وجو", matches: (item, query) => item.code.toLowerCase().includes(
        query.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 15)).toLowerCase()) }}
      filter={{ label: "وضعیت", options: [{ value: "all", label: "همه" }, ...Object.entries(statuses).map(([value, { title }]) => ({ value, label: title }))],
        matches: (item, value) => value === "all" || item.status === value }}
      sort={{ label: "مرتب‌سازی", options: [{ value: "priority", label: "درخواست‌های باز قدیمی‌تر" }, { value: "newest", label: "جدیدترین درخواست‌ها" }],
        compare: (a, b, order) => order === "newest" ? b.dateOrder - a.dateOrder
          : Number(b.status === "open") - Number(a.status === "open") || a.dateOrder - b.dateOrder }} />
    {selected && <div key={selected.code}>
      <h4 tabIndex={-1} ref={(heading) => { heading?.focus(); }}>پروندهٔ {selected.code}</h4>
      {caseReview("default", undefined, selected)}
      <h4>ثبت نتیجهٔ پرونده</h4>
      {outcome("default", undefined, ({ option, secondaryNote }) => setItems((previous) => previous.map((item) =>
        item.code === selectedCode ? { ...item, status: option === "supplement" ? "documents" : "closed", internalNote: secondaryNote.trim() || item.internalNote } : item)))}
    </div>}
  </>;
}

type Render = (state: PatternState, retry?: () => void) => ReactNode;
function showcase(id: string, title: string, render: Render, hasEmpty = true): Showcase {
  return {
    id,
    title,
    states: {
      default: render("default"),
      loading: render("loading"),
      ...(hasEmpty ? { empty: render("empty") } : {}),
      error: retry => render("error", retry),
    },
  };
}

export const showcases = [
  showcase("insurance-history", "بیمه‌شده · سوابق و شروع ثبت مغایرت", (state, onRetry) => <HistoryScenario state={state} onRetry={onRetry} />),
  showcase("discrepancy-intake", "بیمه‌شده · مرور و ثبت درخواست", intake, false),
  showcase("request-timeline", "بیمه‌شده · پیگیری و اقدام بعدی", timeline),
  showcase("document-completion", "بیمه‌شده · تکمیل مدارک", completion),
  showcase("review-work-queue", "کارشناس · صف بررسی پرونده‌ها", (state, onRetry) => <QueueScenario state={state} onRetry={onRetry} />),
  showcase("case-review", "کارشناس · خلاصهٔ پرونده و مدارک", caseReview),
  showcase("review-outcome", "کارشناس · پیش‌نمایش و ثبت نتیجه", outcome, false),
];
