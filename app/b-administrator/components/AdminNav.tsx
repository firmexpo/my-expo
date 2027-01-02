"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "../admin.module.css";
import {
  ArrowUpRightIcon,
  BuilderIcon,
  CalendarIcon,
  CarrierIcon,
  DealerIcon,
  FolderIcon,
  GridIcon,
  QuoteIcon,
  SettingsIcon,
  SparkIcon,
} from "./AdminIcons";

type NavIcon = typeof GridIcon;

const workspaceLinks: Array<{
  href: string;
  label: string;
  icon: NavIcon;
  exact: boolean;
  matchPrefixes?: string[];
  children?: Array<{
    href: string;
    label: string;
    icon: NavIcon;
  }>;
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
    href: "/b-administrator/carriers",
    label: "Shipping & Carriers",
    icon: CarrierIcon,
    exact: false,
    children: [
      {
        href: "/b-administrator/shipping-quotes",
        label: "Shipping Quotes",
        icon: QuoteIcon,
      },
    ],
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
    href: "/carriers",
    label: "Carrier directory",
    icon: CarrierIcon,
  },
  {
    href: "/logistics",
    label: "Logistics services",
    icon: CarrierIcon,
  },
  {
    href: "/shipping-quotes",
    label: "Shipping quotes",
    icon: QuoteIcon,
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
        const linkContent = (
          <>
            <Icon />
            <span>{item.label}</span>
          </>
        );
        const linkClass = `${styles.navLink} ${active ? styles.navLinkActive : ""}`;

        if (!item.children?.length) {
          return (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass}
              aria-current={active ? "page" : undefined}
            >
              {linkContent}
            </Link>
          );
        }

        return (
          <div key={item.href} className={styles.navGroup}>
            <Link
              href={item.href}
              className={linkClass}
              aria-current={active ? "page" : undefined}
            >
              {linkContent}
            </Link>
            <div className={styles.navSubNav}>
              {item.children.map((child) => {
                const ChildIcon = child.icon;
                const childActive =
                  pathname === child.href ||
                  pathname.startsWith(`${child.href}/`);

                return (
                  <Link
                    key={child.href}
                    href={child.href}
                    className={`${styles.navLink} ${styles.navSubLink} ${
                      childActive ? styles.navLinkActive : ""
                    }`}
                    aria-current={childActive ? "page" : undefined}
                  >
                    <ChildIcon />
                    <span>{child.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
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
