import Link from "next/link";
import { getUser } from "@/features/iam-admin/api/users.server";
import { lifecycleAction } from "@/features/iam-admin/user-actions";
import { AdminButton, UserBadge } from "@/shared/ui/admin-ui";
import { userManagementAccess } from "@/shared/api/server-client";
import { ListReadState, ListStatus } from "../../list-status";
import styles from "../../dashboard.module.css";

export const metadata = { title: "جزئیات کاربر" };

export default async function UserPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const [{ id }, { result }] = await Promise.all([params, searchParams]);
  const record = await getUser(id);
  const canManage = record.status === "ok" && await userManagementAccess() === "allowed";
  return (
    <>
      <header className={styles.pageTitle}>
        <Link className={styles.backLink} href="/dashboard/users">بازگشت به فهرست کاربران</Link>
        <h1>جزئیات کاربر</h1>
      </header>
      {record.status !== "ok" ? <ListReadState status={record.status} users /> :
      <section className={styles.detailPanel} aria-label="حساب کاربر">
        {result === "pending" && <p role="status">درخواست پذیرفته شده و تغییر وضعیت هنوز در حال انجام است.</p>}
        {result === "updated" && <p role="status">وضعیت کاربر تغییر کرد.</p>}
        {result === "conflict" && <p role="alert">وضعیت کاربر تغییر کرده بود. اطلاعات تازه را بررسی کنید و دوباره تصمیم بگیرید.</p>}
        {result === "invalid" && <p role="alert">درخواست تغییر وضعیت معتبر نبود.</p>}
        {(result === "forbidden" || result === "unauthenticated" || result === "unavailable" ||
          result === "unconfigured" || result === "not-found" || result === "rate-limited" ||
          result === "service-auth-rejected") && <ListStatus status={result} users />}
            <dl className={styles.userDetails}>
              <div><dt>نام</dt><dd>{record.user.name || "—"}</dd></div>
              <div><dt>ایمیل</dt><dd><bdi>{record.user.email || "—"}</bdi></dd></div>
              <div><dt>وضعیت</dt><dd><UserBadge enabled={record.user.enabled} /></dd></div>
            </dl>
            {result === "pending" ? <Link href={`/dashboard/users/${record.user.id}`}>بررسی دوبارهٔ وضعیت</Link> : canManage && (
              record.user.enabled ? (
                <details>
                  <summary>غیرفعال کردن کاربر</summary>
                  <p>وضعیت این کاربر در نشست آموزشی به غیرفعال تغییر می‌کند.</p>
                  <form action={lifecycleAction.bind(null, record.user.id, record.user.lifecycleVersion, "Disabled")} className={styles.userForm}>
                    <AdminButton type="submit" name="intent" value="Disabled" appearance="outlined">تأیید غیرفعال‌سازی</AdminButton>
                  </form>
                </details>
              ) : (
                <form action={lifecycleAction.bind(null, record.user.id, record.user.lifecycleVersion, "Enabled")} className={styles.userForm}>
                  <AdminButton type="submit" name="intent" value="Enabled" appearance="outlined">فعال کردن کاربر</AdminButton>
                </form>
              ))}
      </section>}
    </>
  );
}
