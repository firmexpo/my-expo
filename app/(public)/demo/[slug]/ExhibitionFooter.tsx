import Link from "next/link";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import styles from "./exhibition.module.css";

export default function ExhibitionFooter({
  slug,
  name,
}: {
  slug: string;
  name: string;
}) {
  const base = `/demo/${slug}`;

  return (
    <footer className={styles.footer}>
      <div className={styles.footerMain}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandWords}>
            <strong>FirmExpo</strong>
            <small>Your business on display.</small>
          </span>
        </Link>

        <p className={styles.footerNote}>
          Behind every business is a story worth telling — and people worth
          meeting.
        </p>

        <div className={styles.footerLinks}>
          <Link href={base}>Exhibition</Link>
          {/* <Link href={`${base}/products`}>Products</Link> */}
          <Link href={`${base}/go-live`}>Go Live</Link>
          {/* <Link href="/demo">All exhibitors</Link> */}
          <Link href="/about">About FirmExpo</Link>

        </div>
      </div>

      <div className={styles.footerBase}>
        <span>© 2026 FirmExpo. All rights reserved.</span>
        <span>{name} is a fictional company, shown for demonstration.</span>
        <CodeBoosterCredit />
      </div>
    </footer>
  );
}
