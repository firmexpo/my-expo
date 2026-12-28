"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "../admin.module.css";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  CalendarIcon,
  DealerIcon,
  FolderIcon,
  GridIcon,
  SettingsIcon,
  SparkIcon,
} from "./AdminIcons";

const workspaceLinks: Array<{
  href: string;
  label: string;
  icon: typeof GridIcon;
  exact: boolean;
  matchPrefixes?: string[];
}> = [
  {
    href: "/b-administrator",
    label: "Overview",
    icon: GridIcon,
    exact: true,
  },
  {
    href: "/b-administrator/summits",
    label: "Summits",
    icon: CalendarIcon,
    exact: false,
  },
  {
    href: "/b-administrator/launches",
    label: "Launches",
    icon: SparkIcon,
    exact: false,
  },
  {
    href: "/b-administrator/events",
    label: "Business Events",
    icon: CalendarIcon,
    exact: false,
  },
  {
    href: "/b-administrator/dealerships",
    label: "Dealerships",
    icon: DealerIcon,
    exact: false,
  },
  {
    href: "/b-administrator/template-builder",
    label: "Page builder",
    icon: BuilderIcon,
    exact: false,
    matchPrefixes: ["/b-administrator/pages"],
  },
  {
    href: "/b-administrator/files",
    label: "File library",
    icon: FolderIcon,
    exact: false,
  },
  {
    href: "/b-administrator/settings",
    label: "Settings",
    icon: SettingsIcon,
    exact: false,
  },
];

const siteLinks = [
  {
    href: "/summits",
    label: "Summit index",
    icon: CalendarIcon,
  },
  {
    href: "/launches",
    label: "Launch index",
    icon: SparkIcon,
  },
  {
    href: "/events",
    label: "Events",
    icon: CalendarIcon,
  },
  {
    href: "/dealerships",
    label: "Dealership directory",
    icon: DealerIcon,
  },
  {
    href: "/",
    label: "View live site",
    icon: ArrowUpRightIcon,
  },
];

export default function AdminNav({
  variant = "sidebar",
}: {
  variant?: "sidebar" | "mobile";
}) {
  const pathname = usePathname();
  const navClass = variant === "mobile" ? styles.mobileNav : styles.nav;

  return (
    <nav className={navClass} aria-label="B-Administrator">
      {workspaceLinks.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href) ||
            (item.matchPrefixes?.some((prefix) => pathname.startsWith(prefix)) ??
              false);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon />
            <span>{item.label}</span>
          </Link>
        );
      })}

      {variant === "sidebar" ? (
        <p className={styles.navLabel}>Public site</p>
      ) : null}

      {siteLinks.map((item) => {
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            className={`${styles.navLink} ${styles.navLinkMuted}`}
          >
            <Icon />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
