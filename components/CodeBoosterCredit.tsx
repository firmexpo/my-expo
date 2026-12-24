import Image from "next/image";
import { marketingPartner } from "@/lib/site";
import styles from "./CodeBoosterCredit.module.css";

export default function CodeBoosterCredit({
  className = "",
  tone = "dark",
  compact = false,
}: {
  className?: string;
  tone?: "dark" | "light";
  compact?: boolean;
}) {
  const classes = [
    styles.credit,
    tone === "light" ? styles.light : "",
    compact ? styles.compact : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      href={marketingPartner.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Marketed by ${marketingPartner.name}`}
      className={classes}
    >
      <span className={styles.label}>Marketed by</span>
      <span className={styles.plate}>
        <Image
          src={marketingPartner.logo}
          alt={marketingPartner.name}
          width={marketingPartner.logoWidth}
          height={marketingPartner.logoHeight}
          unoptimized
          className={styles.logo}
        />
      </span>
    </a>
  );
}
