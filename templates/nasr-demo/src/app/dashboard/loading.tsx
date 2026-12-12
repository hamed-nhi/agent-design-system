import styles from "./dashboard.module.css";

export default function LoadingDashboard() {
  return <p className={styles.empty} role="status">در حال دریافت اطلاعات…</p>;
}
