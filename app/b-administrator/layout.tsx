import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import { requireAdminSession } from "@/app/lib/auth";
import AdminLogoutButton from "./components/AdminLogoutButton";
import AdminNav from "./components/AdminNav";
import FilePickerProvider from "./components/FilePickerProvider";
import styles from "./admin.module.css";

export const metadata: Metadata = {
  title: {
    default: "Overview",
    template: "%s · B-Administrator",
  },
  description:
    "Private FirmExpo administration for summits, launches, business events, shipping carriers, dealerships, and categorized builder pages.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function AdministratorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { user } = await requireAdminSession();
  const initials = getInitials(user.name);

  return (
    <div className={styles.shell}>
      <FilePickerProvider>
        <aside className={styles.sidebar}>
          <Link
            href="/b-administrator"
            className={styles.brand}
            aria-label="B-Administrator overview"
          >
            <span className={styles.brandMark} aria-hidden="true">
              B
            </span>
            <span className={styles.brandCopy}>
              <strong>B-Administrator</strong>
              <small>FirmExpo workspace</small>
            </span>
          </Link>

          <AdminNav />

          <div className={styles.sidebarFoot}>
            <div className={styles.localBadge}>
              <span aria-hidden="true" />
              Secure workspace
            </div>
            <div className={styles.adminCard}>
              <span className={styles.avatar} aria-hidden="true">
                {initials}
              </span>
              <span className={styles.adminIdentity}>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </span>
            </div>
            <AdminLogoutButton />
          </div>
        </aside>

        <div className={styles.workspace}>
          <header className={styles.mobileBar}>
            <Link
              href="/b-administrator"
              className={styles.mobileBrand}
              aria-label="B-Administrator overview"
            >
              <span className={styles.brandMark} aria-hidden="true">
                B
              </span>
              <span>B-Administrator</span>
            </Link>
            <AdminNav variant="mobile" />
            <AdminLogoutButton compact />
          </header>
          <main className={styles.main}>{children}</main>
        </div>
      </FilePickerProvider>
    </div>
  );
}
