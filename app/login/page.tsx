import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import { getAdminSession } from "@/app/lib/auth";
import { getSafeAdminNextPath } from "@/app/lib/auth-config";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Administrator sign in",
  description: "Sign in to the FirmExpo B-Administrator workspace.",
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

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath = getSafeAdminNextPath(nextParam);

  const session = await getAdminSession();
  if (session) redirect(nextPath);

  return (
    <main className={styles.page}>
      <section className={styles.shell} aria-labelledby="login-title">
        <aside className={styles.brandPanel}>
          <Link href="/" className={styles.brandLink} aria-label="FirmExpo home">
            <span className={styles.brandMark} aria-hidden="true">
              B
            </span>
            <span className={styles.brandCopy}>
              <strong>B-Administrator</strong>
              <small>FirmExpo workspace</small>
            </span>
          </Link>

          <div className={styles.hero}>
            <p className={styles.kicker}>Private workspace</p>
            <h1>
              Your exposition,
              <br />
              <em>under control.</em>
            </h1>
            <p>
              Build pages, save drafts and publish polished HTML from one
              focused administrator workspace.
            </p>
          </div>

          <ul className={styles.pointList} aria-label="Workspace tools">
            <li>Dual-mode page builder</li>
            <li>Saved drafts and HTML exports</li>
            <li>Secure, database-backed sessions</li>
          </ul>
        </aside>

        <div className={styles.formPanel}>
          <div className={styles.formHeader}>
            <p className={styles.formKicker}>Administrator access</p>
            <h2 id="login-title">Welcome back</h2>
            <p>Sign in with your administrator account to continue.</p>
          </div>

          <LoginForm nextPath={nextPath} />

          <div className={styles.formFooter}>
            <span>Authorized administrators only.</span>
            <Link href="/" className={styles.backLink}>
              Back to FirmExpo <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.pageFooter}>
        <span>© {new Date().getFullYear()} FirmExpo · Secure administrator portal</span>
        <CodeBoosterCredit tone="light" compact />
      </div>
    </main>
  );
}
