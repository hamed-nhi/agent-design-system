"use client";

import { useRouter } from "next/navigation";
import { AdminButton } from "@/shared/ui/admin-ui";

export function RetryButton() {
  const router = useRouter();
  return <AdminButton appearance="outlined" type="button" onClick={() => router.refresh()}>تلاش دوباره</AdminButton>;
}
