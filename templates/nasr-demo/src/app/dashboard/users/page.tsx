import Link from "next/link";
import { listUsers } from "@/features/iam-admin/api/lists.server";
import { UserBadge, UserSearch } from "@/shared/ui/admin-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/admin-table";
import { userManagementAccess } from "@/shared/api/server-client";
import { ListReadState } from "../list-status";
import styles from "../dashboard.module.css";

export const metadata = { title: "مدیریت کاربران" };

export default async function UsersPage({ searchParams }: {
  searchParams: Promise<{ page?: string | string[]; search?: string | string[]; enabled?: string; result?: string }>;
}) {
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim().slice(0, 100) : "";
  const parsedPage = typeof params.page === "string" && /^\d+$/.test(params.page) ? Number(params.page) : 1;
  const page = parsedPage >= 1 && parsedPage <= 1000000 ? parsedPage : 1;
  const enabled = params.enabled === "true" ? true : params.enabled === "false" ? false : undefined;
  const result = await listUsers(page, search, enabled);
  const canCreate = result.status === "ok" && await userManagementAccess() === "allowed";
  const hasFilters = Boolean(search) || enabled !== undefined;
  const filters = { search, enabled: enabled === undefined ? undefined : String(enabled) };

  return (
    <>
      <header className={styles.pageTitle}>
        <div className={styles.titleRow}>
          <h1>مدیریت کاربران</h1>
          {canCreate && <Link className={styles.primaryLink} href="/dashboard/users/new">ثبت کاربر</Link>}
        </div>
        {params.result === "created" && <p role="status">کاربر در نشست آموزشی ثبت شد.</p>}
        {params.result === "pending" && <p role="status">درخواست پذیرفته شد و ثبت کاربر هنوز در حال انجام است.</p>}
      </header>
      {result.status !== "ok" ? <ListReadState status={result.status} users /> : <>
        <div className={styles.toolbar}>
          <form action="/dashboard/users" className={styles.search} role="search" aria-label="جست‌وجوی کاربران">
            <UserSearch key={search} search={search} />
            {enabled !== undefined && <input type="hidden" name="enabled" value={String(enabled)} />}
          </form>
          {hasFilters && <Link className={styles.secondaryLink} href="/dashboard/users">پاک کردن فیلترها</Link>}
        </div>
        {result.rows.length === 0 ? (
          <p className={styles.empty} role="status">{hasFilters ? "نتیجه‌ای پیدا نشد." : "هنوز کاربری ثبت نشده است."}</p>
        ) : <div className={styles.tableFrame} role="region" aria-label="فهرست کاربران" tabIndex={0}>
          <Table className={styles.table} aria-label="کاربران">
            <TableHeader><TableRow><TableHead scope="col">نام</TableHead><TableHead scope="col">ایمیل</TableHead><TableHead scope="col">وضعیت</TableHead></TableRow></TableHeader>
            <TableBody>
              {result.rows.map(row => (
                <TableRow key={row.id}>
                  <TableCell><Link href={`/dashboard/users/${row.id}`}>{row.name === "—" ? "جزئیات کاربر" : row.name}</Link></TableCell>
                  <TableCell dir="auto">{row.email}</TableCell>
                  <TableCell><UserBadge enabled={row.enabled} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>}
        {(page > 1 || page < result.totalPages) && (
          <nav className={styles.pagination} aria-label="صفحه‌بندی کاربران">
            {page > 1 && <Link href={{ pathname: "/dashboard/users", query: { ...filters, page: page - 1 } }}>صفحهٔ قبل</Link>}
            {page < result.totalPages && <Link href={{ pathname: "/dashboard/users", query: { ...filters, page: page + 1 } }}>صفحهٔ بعد</Link>}
          </nav>
        )}
      </>}
    </>
  );
}
