import Link from "next/link";
import { logoutToken } from "@/shared/auth/iam.server";
import { AdminButton } from "@/shared/ui/admin-ui";
import styles from "../page.module.css";

export const dynamic = "force-dynamic";

export default async function Signout() {
  const token = await logoutToken();
  return (
    <main className={styles.landing}>
      <section className={styles.entry} aria-labelledby="signout-title">
        <div className={styles.signin}>
          <h1 id="signout-title">خروج از نشست آموزشی</h1>
          {token ? <form action="/logout" method="post">
            <input type="hidden" name="csrf" value={token} />
            <AdminButton type="submit">تأیید خروج</AdminButton>
          </form> : <Link href="/starter">بازگشت به صفحهٔ ورود</Link>}
        </div>
      </section>
    </main>
  );
}
