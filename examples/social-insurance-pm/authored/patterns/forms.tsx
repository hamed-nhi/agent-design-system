"use client";

import { useState, type ReactNode } from "react";
import { Button, FileItem, FileUpload, Stepper, StepperItem, TextField } from "@/design-system";
import { PatternFeedback, type Option, type PatternProps } from "./records";
import {Choice} from "./choice";
import styles from "./patterns.module.css";

type Values = Record<string, string>;
type Field<K extends string> = { name: K; label: string; placeholder?: string; multiline?: boolean; required?: boolean };
type Errors<K extends string> = Partial<Record<K, string>>;
type ReviewStage = "edit" | "review" | "done";

function FieldInput({ field, value, error, onChange }: { field: Field<string>; value: string; error?: string; onChange: (value: string) => void }) {
  const props = { label: field.label, placeholder: field.placeholder, labelPosition: "above" as const, required: field.required, value, error };
  return field.multiline ? <TextField {...props} multiline onChange={(event) => onChange(event.target.value)} />
    : <TextField {...props} onChange={(event) => onChange(event.target.value)} />;
}

export type PrefillReviewFormProps<T extends Values> = PatternProps & {
  initialValues: T; fields: readonly Field<Extract<keyof T, string>>[];
  labels: { steps: string; edit: string; review: string; next: string; back: string; submit: string };
  validate?: (values: T) => Errors<Extract<keyof T, string>>; renderReview: (values: T) => ReactNode;
  confirmation: ReactNode; onSubmit?: (values: T) => void;
};

export function PrefillReviewForm<T extends Values>({ initialValues, fields, labels, validate, renderReview, confirmation, onSubmit, state, copy, onRetry }: PrefillReviewFormProps<T>) {
  const [values, setValues] = useState(initialValues);
  const [stage, setStage] = useState<ReviewStage>("edit");
  const [attempted, setAttempted] = useState(false);
  if (state !== "default") return <PatternFeedback state={state} copy={copy} onRetry={onRetry} />;
  const errors = attempted ? validate?.(values) : undefined;

  return (
    <div className={styles.stack}>
      <Stepper aria-label={labels.steps}>
        <StepperItem label="۱" title={labels.edit} status={stage === "edit" ? "current" : "completed"} />
        <StepperItem label="۲" title={labels.review} status={stage === "edit" ? "upcoming" : stage === "review" ? "current" : "completed"} />
      </Stepper>
      {stage === "edit" && <form className={styles.stack} onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (!Object.values(validate?.(values) ?? {}).some(Boolean)) setStage("review");
      }}>
        <div className={styles.formGrid}>{fields.map((field) => <div key={field.name} data-multiline-field={field.multiline || undefined}>
          <FieldInput field={field} value={values[field.name]} error={errors?.[field.name]}
            onChange={(value) => setValues((previous) => ({ ...previous, [field.name]: value }))}/>
        </div>)}</div>
        <div className={styles.formAction}><Button type="submit">{labels.next}</Button></div>
      </form>}
      {stage === "review" && <div className={styles.feedback}>
        {renderReview(values)}
        <div className={styles.inline}>
          <Button appearance="outlined" onClick={() => setStage("edit")}>{labels.back}</Button>
          <Button onClick={() => { onSubmit?.(values); setStage("done"); }}>{labels.submit}</Button>
        </div>
      </div>}
      {stage === "done" && <div className={styles.feedback} role="status">{confirmation}</div>}
    </div>
  );
}

export type AttachmentItem = { id: string; label: string; badge?: ReactNode; required?: boolean };
export type SelectedAttachments = Readonly<Record<string, File>>;
export type AttachmentChecklistProps = PatternProps & {
  items: readonly AttachmentItem[]; accept?: string;
  validateFile?: (file: File, item: AttachmentItem) => string | undefined;
  renderItemAction?: (item: AttachmentItem, select: (file: File) => void) => ReactNode;
  labels: { choose: (item: AttachmentItem) => string; remove: (item: AttachmentItem) => string; selected: string; submit: string };
  renderProgress?: (selected: number, total: number) => ReactNode; confirmation: ReactNode;
  onSubmit?: (selected: SelectedAttachments) => void;
};

export function AttachmentChecklist({ items, accept, validateFile, renderItemAction, labels, renderProgress, confirmation, onSubmit, state, copy, onRetry }: AttachmentChecklistProps) {
  const [files, setFiles] = useState<Record<string, File>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  if (state !== "default" || !items.length) return <PatternFeedback state={state === "default" ? "empty" : state} copy={copy} onRetry={onRetry} />;
  const required = items.filter(({ required }) => required);
  const count = required.filter(({ id }) => files[id]).length;

  function select(item: AttachmentItem, file?: File) {
    const error = file && validateFile?.(file, item);
    setSubmitted(false);
    setErrors((previous) => ({ ...previous, [item.id]: error || "" }));
    if (error) return;
    setFiles((previous) => {
      const next = { ...previous };
      if (file) next[item.id] = file;
      else delete next[item.id];
      return next;
    });
  }

  return (
    <div className={styles.stack}>
      {items.map((item) => <section key={item.id} className={styles.documentCard} aria-label={item.label}>
        <div className={styles.inline}><strong>{item.label}</strong>{item.badge}</div>
        <FileUpload appearance="input" title={item.label} actionLabel={labels.choose(item)} accept={accept} onChange={(list) => {
          if (list?.[0]) select(item, list[0]);
        }} />
        {renderItemAction?.(item, (file) => select(item, file))}
        {files[item.id] && <FileItem fileName={files[item.id].name} statusLabel={labels.selected}
          removeAriaLabel={labels.remove(item)} onRemove={() => select(item)} />}
        {errors[item.id] && <p role="alert">{errors[item.id]}</p>}
      </section>)}
      <div className={styles.toolbar}>
        <Button disabled={count !== required.length || submitted} onClick={() => {
          onSubmit?.(Object.fromEntries(items.filter(({ id }) => files[id]).map(({ id }) => [id, files[id]])));
          setSubmitted(true);
        }}>{labels.submit}</Button>
        <div role="status">{submitted ? confirmation : renderProgress?.(count, required.length)}</div>
      </div>
    </div>
  );
}

export type NoteDraft = { option: string; primaryNote: string; secondaryNote: string };
export type DualNoteComposerProps = PatternProps & {
  options: readonly Option[]; labels: { option: string; primary: string; secondary: string; secondaryHint?: string; preview: string; back: string; submit: string };
  primaryRequired?: (option: string) => boolean;
  validate?: (draft: NoteDraft) => Errors<"primaryNote" | "secondaryNote">;
  renderPreview: (draft: NoteDraft) => ReactNode; confirmation: ReactNode; onSubmit?: (draft: NoteDraft) => void;
};

export function DualNoteComposer({ options, labels, primaryRequired, validate, renderPreview, confirmation, onSubmit, state, copy, onRetry }: DualNoteComposerProps) {
  const [draft, setDraft] = useState<NoteDraft>({ option: options[0]?.value ?? "", primaryNote: "", secondaryNote: "" });
  const [stage, setStage] = useState<ReviewStage>("edit");
  const [attempted, setAttempted] = useState(false);
  if (state !== "default") return <PatternFeedback state={state} copy={copy} onRetry={onRetry} />;
  const errors = attempted ? validate?.(draft) : undefined;
  const update = (key: keyof NoteDraft, value: string) => setDraft((previous) => ({ ...previous, [key]: value }));

  if (stage === "done") return <div className={styles.feedback} role="status">{confirmation}</div>;
  if (stage === "review") return (
    <div className={styles.stack}>
      {renderPreview(draft)}
      <div className={styles.inline}>
        <Button appearance="outlined" onClick={() => setStage("edit")}>{labels.back}</Button>
        <Button onClick={() => { onSubmit?.(draft); setStage("done"); }}>{labels.submit}</Button>
      </div>
    </div>
  );

  return (
    <form className={styles.stack} onSubmit={(event) => {
      event.preventDefault();
      setAttempted(true);
      if (!Object.values(validate?.(draft) ?? {}).some(Boolean)) setStage("review");
    }}>
      <Choice label={labels.option} value={draft.option} options={options} onChange={value=>update("option",value)}/>
      <TextField multiline label={labels.primary} labelPosition="above" required={primaryRequired?.(draft.option)}
        value={draft.primaryNote} onChange={(event) => update("primaryNote", event.target.value)} error={errors?.primaryNote} />
      <div className={styles.privateNote}>
        <div className={styles.privateHeader}>
          <svg className={styles.privateIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg>
          <span>{labels.secondary}</span>
        </div>
        <TextField multiline aria-label={labels.secondary} description={labels.secondaryHint}
          value={draft.secondaryNote} onChange={(event) => update("secondaryNote", event.target.value)} error={errors?.secondaryNote} />
      </div>
      <div className={styles.formAction}><Button type="submit">{labels.preview}</Button></div>
    </form>
  );
}
