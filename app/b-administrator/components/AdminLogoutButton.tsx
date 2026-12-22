"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../admin.module.css";
import { LogoutIcon } from "./AdminIcons";

export default function AdminLogoutButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    if (pending) return;
    setPending(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear the local view even if the network request fails.
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      className={`${styles.logoutButton} ${compact ? styles.logoutCompact : ""}`}
      onClick={handleLogout}
      disabled={pending}
      aria-label={pending ? "Signing out" : "Sign out"}
      title="Sign out"
    >
      <LogoutIcon />
      {compact ? null : <span>{pending ? "Signing out…" : "Sign out"}</span>}
    </button>
  );
}
