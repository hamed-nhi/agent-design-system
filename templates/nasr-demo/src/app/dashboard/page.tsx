import Link from "next/link";
import styles from "./dashboard.module.css";

export const metadata = { title: "داشبورد مدیریت" };

export default function Dashboard() {
  return (
    <>
      <header className={styles.pageTitle}><h1>داشبورد مدیریت</h1></header>
      <nav className={styles.overview} aria-label="بخش‌های مدیریت">
        <Link className={styles.secondaryLink} href="/dashboard/users">مدیریت کاربران</Link>
        <Link className={styles.secondaryLink} href="/dashboard/roles">مدیریت نقش‌ها</Link>
        <Link className={styles.secondaryLink} href="/gallery">گالری اجزا</Link>
      </nav>
    </>
  );
}
