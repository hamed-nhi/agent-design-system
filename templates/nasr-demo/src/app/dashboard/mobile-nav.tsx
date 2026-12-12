"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { AdminButton } from "@/shared/ui/admin-ui";
import styles from "./dashboard.module.css";

export function MobileNav({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 761px)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) dialog.current?.close();
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className={styles.mobileNav}>
      <AdminButton appearance="outlined" type="button" aria-haspopup="dialog" aria-controls="dashboard-nav"
        onClick={() => dialog.current?.showModal()}>
        منو
      </AdminButton>
      <dialog ref={dialog} id="dashboard-nav" className={styles.drawer} aria-label="منوی مدیریت"
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}>
        <div className={styles.drawerContent}>
          <div className={styles.drawerActions}>
            <AdminButton appearance="outlined" type="button" onClick={() => dialog.current?.close()}>بستن منو</AdminButton>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  );
}
