import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import TemplateWorkspace from "./components/TemplateWorkspace";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import styles from "./admin.module.css";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BuilderIcon,
  CalendarIcon,
  CodeIcon,
  DealerIcon,
  PageIcon,
  PinIcon,
  PlusIcon,
  SparkIcon,
} from "./components/AdminIcons";

export const metadata: Metadata = {
  title: "Overview",
};

const stats = [
  {
    value: "03",
    label: "Upcoming summits",
    note: "December 2026 through February 2027",
  },
  {
    value: "03",
    label: "Summit guides live",
    note: "MBP · VGGS · Web Summit Qatar",
  },
  {
    value: "01",
    label: "HTML page type",
    note: "Complete documents or pasted fragments",
  },
  {
    value: "2×",
    label: "Editing paths",
    note: "Source editor or direct live preview editing",
  },
];

const summits = [
  {
    month: "Dec",
    day: "21",
    title: "MBP 2026 Bangkok",
    detail: "Bangkok, Thailand · 21–22 December 2026",
    href: "/summits/mbp-2026-bangkok",
  },
  {
    month: "Jan",
    day: "10",
    title: "Vibrant Gujarat Global Summit 2027",
    detail: "Gandhinagar, India · 10–12 January 2027",
    href: "/summits/vibrant-gujarat-global-summit-2027",
  },
  {
    month: "Jan",
    day: "31",
    title: "Web Summit Qatar 2027",
    detail: "Doha, Qatar · 31 January–3 February 2027",
    href: "/summits/web-summit-qatar-2027",
  },
];

const quickActions = [
  {
    href: "/b-administrator/template-builder",
    label: "Open page builder",
    note: "Paste HTML and shape it in a sandboxed live split view.",
    icon: BuilderIcon,
  },
  {
    href: "/b-administrator/template-builder?new=1",
    label: "Start a blank HTML page",
    note: "Begin with an empty source editor and save it to the database.",
    icon: PlusIcon,
  },
  {
    href: "/b-administrator/pages",
    label: "Review saved pages",
    note: "Manage draft, disabled, and enabled HTML pages.",
    icon: PageIcon,
  },
  {
    href: "/b-administrator/summits",
    label: "Manage summits",
    note: "Link HTML pages, edit metadata, and publish summit URLs.",
    icon: CalendarIcon,
  },
  {
    href: "/b-administrator/dealerships",
    label: "Manage dealerships",
    note: "Add industrial dealers, brands, and per-field public visibility.",
    icon: DealerIcon,
  },
  {
    href: "/summits",
    label: "Review the summit index",
    note: "Check dates, cities, and published guides.",
    icon: CalendarIcon,
  },
  {
    href: "/",
    label: "View the live site",
    note: "Open the public FirmExpo experience.",
    icon: ArrowUpRightIcon,
  },
];

export default function AdministratorOverviewPage() {
  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Workspace overview</p>
          <h1 className={styles.pageTitle}>Everything behind the showcase.</h1>
          <p className={styles.pageLead}>
            Keep the summit calendar current, shape the next page from HTML in
            a sandboxed live preview, and move a finished page into production.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/" target="_blank" className={styles.buttonSecondary}>
            View site
            <ArrowUpRightIcon />
          </Link>
          <Link
            href="/b-administrator/template-builder"
            className={styles.buttonPrimary}
          >
            <BuilderIcon />
            Open builder
          </Link>
        </div>
      </header>

      <section className={styles.statsGrid} aria-label="Workspace statistics">
        {stats.map((stat, index) => (
          <article key={stat.label} className={styles.statCard}>
            <span className={styles.statIndex}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <strong className={styles.statValue}>{stat.value}</strong>
            <span className={styles.statLabel}>{stat.label}</span>
            <span className={styles.statNote}>{stat.note}</span>
          </article>
        ))}
      </section>

      <div className={styles.contentGrid}>
        <div className={styles.mainColumn}>
          <section
            className={`${styles.panel} ${styles.spotlight}`}
            aria-labelledby="next-summit-title"
          >
            <div className={styles.spotlightCopy}>
              <span className={styles.spotlightKicker}>
                Next on the calendar
              </span>
              <h2 id="next-summit-title" className={styles.spotlightTitle}>
                Web Summit Qatar 2027
              </h2>
              <p className={styles.spotlightBody}>
                The fourth edition lands at the Doha Exhibition and Convention
                Center with 30,000+ attendees, 1,600 startups, and nine content
                tracks. The public guide is live and ready for the next update.
              </p>
              <div className={styles.spotlightMeta}>
                <span>
                  <CalendarIcon />
                  31 Jan–3 Feb 2027
                </span>
                <span>
                  <PinIcon />
                  Doha, Qatar
                </span>
              </div>
              <div className={styles.spotlightStats} aria-label="Summit facts">
                <span>30,000+ attendees</span>
                <span>1,600 startups</span>
                <span>09 tracks</span>
              </div>
              <div className={styles.spotlightActions}>
                <Link
                  href="/summits/web-summit-qatar-2027"
                  className={styles.buttonPrimary}
                >
                  View public page
                  <ArrowUpRightIcon />
                </Link>
                <Link
                  href="/b-administrator/template-builder"
                  className={styles.buttonSecondary}
                >
                  <SparkIcon />
                  Build the next page
                </Link>
              </div>
            </div>
            <div className={styles.spotlightMedia}>
              <Image
                src="/images/summits/websummit-qatar-2027.jpg"
                alt="Opening night at Web Summit Qatar"
                fill
                sizes="(max-width: 760px) 100vw, 42vw"
                priority
              />
              <span className={styles.mediaBadge}>Official event image</span>
            </div>
          </section>

          <section className={styles.panel} aria-labelledby="summit-calendar-title">
            <div className={styles.panelHeader}>
              <h2 id="summit-calendar-title" className={styles.panelTitle}>
                Summit calendar
              </h2>
              <span className={styles.panelMeta}>3 published</span>
            </div>
            <div className={styles.summitList}>
              {summits.map((summit) => (
                <Link
                  key={summit.href}
                  href={summit.href}
                  className={styles.summitRow}
                >
                  <span className={styles.dateTile} aria-hidden="true">
                    <span>{summit.month}</span>
                    <strong>{summit.day}</strong>
                  </span>
                  <span className={styles.summitInfo}>
                    <strong>{summit.title}</strong>
                    <small>{summit.detail}</small>
                  </span>
                  <span className={styles.statusPill}>Published</span>
                  <span className={styles.rowArrow} aria-hidden="true">
                    <ArrowUpRightIcon />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className={styles.sideColumn}>
          <section className={styles.panel} aria-labelledby="quick-actions-title">
            <div className={styles.panelHeader}>
              <h2 id="quick-actions-title" className={styles.panelTitle}>
                Quick actions
              </h2>
              <span className={styles.panelMeta}>Start here</span>
            </div>
            <div className={styles.quickList}>
              {quickActions.map((action) => {
                const Icon = action.icon;
                const external = action.href === "/";

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={styles.quickAction}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer" : undefined}
                  >
                    <span className={styles.quickIcon} aria-hidden="true">
                      <Icon />
                    </span>
                    <span className={styles.quickText}>
                      <strong>{action.label}</strong>
                      <small>{action.note}</small>
                    </span>
                    <span className={styles.quickArrow} aria-hidden="true">
                      <ArrowRightIcon />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <TemplateWorkspace />

          <section className={styles.panel} aria-labelledby="builder-note-title">
            <div className={styles.panelHeader}>
              <h2 id="builder-note-title" className={styles.panelTitle}>
                Builder output
              </h2>
              <CodeIcon className={styles.quickArrow} />
            </div>
            <div className={styles.workspacePanel}>
              <div className={styles.workspaceIntro}>
                <div>
                  <h3>HTML pages, ready to ship</h3>
                  <p>
                    Edit the source directly or change text, links, and images
                    inside the live preview, then download the finished markup.
                  </p>
                </div>
                <span className={styles.quickIcon} aria-hidden="true">
                  <PageIcon />
                </span>
              </div>
              <div className={styles.savedList}>
                <div className={styles.savedRow}>
                  <span className={styles.savedRowMain}>
                    <strong>Live sandboxed preview</strong>
                    <small>
                      Scripts stay off while styles, images, and in-place edits
                      render immediately.
                    </small>
                  </span>
                </div>
                <div className={styles.savedRow}>
                  <span className={styles.savedRowMain}>
                    <strong>route-name.html</strong>
                    <small>
                      Download the exact HTML source as a single file.
                    </small>
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <footer className={styles.adminFooter}>
        <span>
          <strong>B-Administrator</strong> · FirmExpo internal workspace
        </span>
        <span>Database drafts · No publishing pipeline connected</span>
        <CodeBoosterCredit tone="light" compact />
      </footer>
    </div>
  );
}
