import { randomUUID } from "node:crypto";
import Link from "next/link";
import { userManagementAccess } from "@/shared/api/server-client";
import { ListReadState } from "../../list-status";
import { ProvisionForm } from "../user-forms";
import styles from "../../dashboard.module.css";

export const metadata = { title: "ثبت کاربر" };

export default async function NewUserPage() {
  const access = await userManagementAccess();
  return (
    <>
      <header className={styles.pageTitle}>
        <Link className={styles.backLink} href="/dashboard/users">بازگشت به فهرست کاربران</Link>
        <h1>ثبت کاربر</h1>
        <p>برای ساخت حساب در 3i، ایمیل کاربر را وارد کنید.</p>
      </header>
      {access === "allowed" ? <ProvisionForm idempotencyKey={randomUUID()} /> : <ListReadState status={access} users />}
    </>
  );
}
