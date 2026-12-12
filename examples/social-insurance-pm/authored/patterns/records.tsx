"use client";

import { useState, type ReactNode } from "react";
import { Accordion, Button, StatusBadge, TextField, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type StatusTone } from "@/design-system";
import {Choice} from "./choice";
import styles from "./patterns.module.css";

export type PatternState = "default" | "loading" | "empty" | "error";
export type PatternCopy = { loading: string; empty: string; error: string; retry?: string };
export type PatternProps = { state: PatternState; copy: PatternCopy; onRetry?: () => void };
export type Column<T> = { id: string; heading: ReactNode; render: (record: T) => ReactNode };
export type Option = { value: string; label: string };

export function PatternFeedback({ state, copy, onRetry }: PatternProps) {
  if (state === "default") return null;
  return (
    <div className={styles.feedback} aria-busy={state === "loading" || undefined}>
      <p role={state === "error" ? "alert" : "status"}>{copy[state]}</p>
      {state === "error" && onRetry && copy.retry && <Button appearance="outlined" onClick={onRetry}>{copy.retry}</Button>}
    </div>
  );
}

export type RecordTableProps<T> = PatternProps & {
  items: readonly T[]; getKey: (item: T) => string; columns: readonly Column<T>[];
  label: string; toolbar?: ReactNode; renderSummary?: (count: number) => ReactNode;
};

export function RecordTable<T>({ items, getKey, columns, label, toolbar, renderSummary, state, copy, onRetry }: RecordTableProps<T>) {
  if (state !== "default") return <PatternFeedback state={state} copy={copy} onRetry={onRetry} />;
  return (
    <div className={styles.stack}>
      {toolbar}
      {renderSummary && <div role="status">{renderSummary(items.length)}</div>}
      {items.length > 0 ? (
        <div className={styles.table} tabIndex={0} role="region" aria-label={label}>
          <Table>
            <TableHeader><TableRow>{columns.map(({ id, heading }) => <TableHead key={id} scope="col">{heading}</TableHead>)}</TableRow></TableHeader>
            <TableBody>{items.map((item) => <TableRow key={getKey(item)}>{columns.map(({ id, heading, render }) => (
              <TableCell key={id}><span aria-hidden className={styles.mobileLabel}>{heading}</span>{render(item)}</TableCell>
            ))}</TableRow>)}</TableBody>
          </Table>
        </div>
      ) : <PatternFeedback state="empty" copy={copy} />}
    </div>
  );
}

export type SearchableQueueProps<T> = Omit<RecordTableProps<T>, "toolbar"> & {
  search: { label: string; actionLabel: string; matches: (item: T, query: string) => boolean };
  filter: { label: string; options: readonly Option[]; matches: (item: T, value: string) => boolean };
  sort: { label: string; options: readonly Option[]; compare: (a: T, b: T, value: string) => number };
};

export function SearchableQueue<T>({ items, search, filter, sort, ...table }: SearchableQueueProps<T>) {
  const [query, setQuery] = useState("");
  const [committedQuery, setCommittedQuery] = useState("");
  const [filterValue, setFilterValue] = useState(filter.options[0]?.value ?? "");
  const [sortValue, setSortValue] = useState(sort.options[0]?.value ?? "");
  const visible = items.filter((item) => search.matches(item, committedQuery) && filter.matches(item, filterValue))
    .sort((a, b) => sort.compare(a, b, sortValue));

  return <RecordTable {...table} items={visible} toolbar={
    <form onSubmit={(event) => { event.preventDefault(); setCommittedQuery(query.trim()); }}>
      <div className={styles.queueFilters}>
        <div className={styles.searchGroup} data-ds-control-row="catalog-button">
          <TextField aria-label={search.label} placeholder={search.label} value={query} onChange={(event) => setQuery(event.target.value)} />
          <Button type="submit" size="medium">{search.actionLabel}</Button>
        </div>
        <div className={styles.filterGroup} data-ds-control-row>
          <Choice {...filter} value={filterValue} onChange={setFilterValue}/>
          <Choice {...sort} value={sortValue} onChange={setSortValue}/>
        </div>
      </div>
    </form>
  } />;
}

export type TimelineItem = {
  id: string; title: ReactNode; status?: {tone: StatusTone; label: string}; date?: ReactNode; details?: ReactNode; action?: ReactNode; current?: boolean;
};

export function StatusTimeline({ items, state, copy, onRetry }: PatternProps & { items: readonly TimelineItem[] }) {
  if (state !== "default" || !items.length) return <PatternFeedback state={state === "default" ? "empty" : state} copy={copy} onRetry={onRetry} />;
  return (
    <ol className={styles.timeline} role="list" data-ds-numbering="fa">
      {items.map(({ id, title, status, date, details, action, current }, index) => (
        <li key={id} aria-current={current ? "step" : undefined}>
          <span className={styles.stepNumber} data-ds-step-number><bdi>{(index + 1).toLocaleString("fa-IR")}</bdi></span>
          <Accordion title={title} badge={status && <StatusBadge tone={status.tone}>{status.label}</StatusBadge>} defaultExpanded={current}>
            {date && <span className={styles.note}>{date}</span>}
            {details}
            {action}
          </Accordion>
        </li>
      ))}
    </ol>
  );
}

export type DetailSection = { id: string; title: ReactNode; content: ReactNode; expanded?: boolean };

export function RecordDetails({ header, sections, state, copy, onRetry }: PatternProps & {
  header?: ReactNode; sections: readonly DetailSection[];
}) {
  if (state !== "default" || !sections.length) return <PatternFeedback state={state === "default" ? "empty" : state} copy={copy} onRetry={onRetry} />;
  return (
    <div className={styles.stack}>
      {header && <div className={styles.toolbar}>{header}</div>}
      {sections.map(({ id, title, content, expanded }) => <Accordion key={id} title={title} defaultExpanded={expanded}>{content}</Accordion>)}
    </div>
  );
}
