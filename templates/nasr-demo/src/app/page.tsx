import Link from "next/link";
import { requireSession } from "@/shared/auth/index.server";
import { AdminButton } from "@/shared/ui/admin-ui";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function Home() {
  const signedIn = (await requireSession()).status === "allowed";
  return (
    <main className={styles.landing}>
      <header className={styles.header}>
        <div className={styles.brand}><span aria-hidden="true" className={styles.mark}>م</span><bdi>قالب مرجع پایه</bdi></div>
        <Link href="/gallery" className={styles.galleryLink}>بازگشت به گالری دیزاین‌سیستم</Link>
      </header>
      <section className={styles.entry} aria-labelledby="entry-title">
        <div className={styles.intro}>
          <h1 id="entry-title">مدیریت کاربران و دسترسی‌ها</h1>
          <p>قالب مرجع پایه با حساب و اطلاعات نمونه.</p>
        </div>
        <div className={styles.signin}>
          <h2>{signedIn ? "داشبورد مدیریت" : "ورود به پنل مدیریت"}</h2>
          <p>{signedIn ? "نشست آموزشی شما فعال است." : "برای مشاهدهٔ صفحات نمونه، با حساب آموزشی وارد شوید."}</p>
          <form action={signedIn ? "/dashboard" : "/login/start"} method={signedIn ? "get" : "post"}>
            <AdminButton type="submit">{signedIn ? "باز کردن داشبورد" : "ورود با حساب آموزشی"}</AdminButton>
          </form>
        </div>
      </section>
    </main>
  );
}
