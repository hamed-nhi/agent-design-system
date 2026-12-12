import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes, ReactNode, Ref } from "react";

import { LinearFilter } from "../../icons/internal";
import styles from "./table.module.css";

export type TableAppearance = "default" | "stroke";

export type TableProps = HTMLAttributes<HTMLTableElement> & {
  appearance?: TableAppearance;
  children: ReactNode;
};

export function Table({ appearance = "default", className, children, ...rest }: TableProps) {
  const classNames = className ? `${styles.table ?? ""} ${className}` : styles.table;

  return (
    <table {...rest} className={classNames} data-appearance={appearance}>
      {children}
    </table>
  );
}

export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement> & {
  children: ReactNode;
};

export function TableHeader({ className, children, ...rest }: TableHeaderProps) {
  const classNames = className ? `${styles.header ?? ""} ${className}` : styles.header;

  return (
    <thead {...rest} className={classNames}>
      {children}
    </thead>
  );
}

export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement> & {
  children: ReactNode;
};

export function TableBody({ className, children, ...rest }: TableBodyProps) {
  const classNames = className ? `${styles.body ?? ""} ${className}` : styles.body;

  return (
    <tbody {...rest} className={classNames}>
      {children}
    </tbody>
  );
}

export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
  actions?: ReactNode;
  children: ReactNode;
};

export function TableRow({ actions, className, children, ...rest }: TableRowProps) {
  const classNames = className ? `${styles.row ?? ""} ${className}` : styles.row;

  return (
    <tr {...rest} className={classNames} data-actions={actions ? "true" : undefined}>
      {children}
      {actions ? (
        <td className={styles.actions}>
          <div className={styles.actionsInner}>{actions}</div>
        </td>
      ) : null}
    </tr>
  );
}

export type TableHeadSortDirection = "ascending" | "descending" | "none";

export type TableHeadProps = ThHTMLAttributes<HTMLTableCellElement> & {
  filter?: boolean;
  filterAriaLabel?: string;
  filterDisabled?: boolean;
  onFilter?: () => void;
  sortDirection?: TableHeadSortDirection;
  children: ReactNode;
  ref?: Ref<HTMLTableCellElement>;
};

export function TableHead({
  filter = false,
  filterAriaLabel = "فیلتر ستون",
  filterDisabled = false,
  onFilter,
  sortDirection,
  className,
  children,
  ref,
  ...rest
}: TableHeadProps) {
  const classNames = className ? `${styles.head ?? ""} ${className}` : styles.head;
  const interactive = Boolean(onFilter) || sortDirection !== undefined;

  return (
    <th {...rest} ref={ref} className={classNames} aria-sort={sortDirection}>
      {interactive ? (
        <button
          type="button"
          className={styles.headButton}
          onClick={onFilter}
          disabled={filterDisabled}
          aria-label={onFilter ? filterAriaLabel : undefined}
        >
          {filter ? (
            <span className={styles.filterIcon}>
              <LinearFilter />
            </span>
          ) : null}
          {children}
        </button>
      ) : (
        <span className={styles.headContent}>
          {filter ? (
            <span className={styles.filterIcon}>
              <LinearFilter />
            </span>
          ) : null}
          {children}
        </span>
      )}
    </th>
  );
}

export type TableActionsHeadProps = Omit<TableHeadProps, "filter" | "children"> & {
  label?: string;
};

export function TableActionsHead({ label = "عملیات", className, ...rest }: TableActionsHeadProps) {
  const classNames = className ? `${styles.actionsHead ?? ""} ${className}` : styles.actionsHead;

  return (
    <TableHead {...rest} className={classNames} filter={false}>
      {label}
    </TableHead>
  );
}

export type TableCellProps = TdHTMLAttributes<HTMLTableCellElement> & {
  stacked?: boolean;
  children: ReactNode;
};

export function TableCell({ stacked = false, className, children, ...rest }: TableCellProps) {
  const classNames = className ? `${styles.cell ?? ""} ${className}` : styles.cell;

  return (
    <td {...rest} className={classNames}>
      {stacked ? <div className={styles.stacked}>{children}</div> : children}
    </td>
  );
}
