/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 20724: "footer"). Positions are in design pixels.
import type { CSSProperties } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";

export const FooterSize = { width: 1520, height: 344 } as const;

const socials = [
  { name: "LinkedIn", href: site.linkedin },
  { name: "Facebook", href: site.facebook },
  { name: "Instagram", href: site.instagram },
  { name: "X", href: site.twitter },
];

const base: CSSProperties = { position: "relative", width: 1520, height: 344, overflow: "hidden", background: "rgba(23,34,46,1.0)" };

export default function Footer({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ ...base, ...style }}>
    <div style={{ position: "absolute", left: 30, top: 0, width: 1460, height: 130.86 }}>
      <img src="/svg/gen/n20726.svg" alt="FirmExpo" aria-hidden draggable={false} style={{ position: "absolute", left: 0, top: 28.43, width: 329.64, height: 74 }} />
      <a href={`mailto:${site.email}`} aria-label={`Email ${site.email}`} style={{ position: "absolute", left: 1164, top: 46.93, width: 296, height: 37, display: "block", textDecoration: "none" }}>
        <img src="/svg/gen/n20741.svg" alt="Email icon" aria-hidden draggable={false} style={{ position: "absolute", left: 0, top: 1, width: 36, height: 36 }} />
        <p style={{ position: "absolute", left: 46, top: 0, width: 250, color: "rgba(255,255,255,1.0)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
          <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 400, letterSpacing: "0.08em" }}>{site.email}</span></span>
        </p>
      </a>
    </div>
    <div style={{ position: "absolute", left: 30, top: 130.86, width: 1460, height: 36 }}>
      <div style={{ position: "absolute", left: 91.5, top: 13.5, width: 1059, height: 0, borderTop: "9px solid rgba(236,116,10,1.0)", boxSizing: "content-box" }} />
      <div style={{ position: "absolute", left: 1180.5, top: 0, width: 188, height: 36 }}>
        <img src="/svg/gen/n20746.svg" alt="LinkedIn, Facebook, Instagram and X" aria-hidden draggable={false} style={{ position: "absolute", left: 0, top: 0, width: 188, height: 36 }} />
        {socials.map((s, i) => (
          <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} style={{ position: "absolute", left: i * 52, top: 0, width: 36, height: 36, display: "block" }} />
        ))}
      </div>
    </div>
    <img src="/svg/gen/n20757.svg" alt="Your business, on display" aria-hidden draggable={false} style={{ position: "absolute", left: 30, top: 166.86, width: 1460, height: 123.07 }} />
    <div style={{ position: "absolute", left: 30, top: 304, width: 1460, display: "flex", alignItems: "center", justifyContent: "space-between", color: "rgba(255,255,255,0.7)", fontFamily: "var(--font-laila)", fontSize: 16, letterSpacing: "0.08em", lineHeight: "24px" }}>
      <span>© 2026 FirmExpo. All rights reserved.</span>
      <CodeBoosterCredit />
      <span style={{ display: "flex", gap: 24 }}>
        <Link href="/summits" style={{ color: "inherit", textDecoration: "none" }}>Summits</Link>
        <Link href="/launches" style={{ color: "inherit", textDecoration: "none" }}>Launches</Link>
        <Link href="/events" style={{ color: "inherit", textDecoration: "none" }}>Events</Link>
        <Link href="/carriers" style={{ color: "inherit", textDecoration: "none" }}>Carriers</Link>
        <Link href="/shipping-quotes" style={{ color: "inherit", textDecoration: "none" }}>Quotes</Link>
        <Link href="/dealerships" style={{ color: "inherit", textDecoration: "none" }}>Dealerships</Link>
        <Link href="/about" style={{ color: "inherit", textDecoration: "none" }}>About</Link>
        <Link href="/demo" style={{ color: "inherit", textDecoration: "none" }}>Demo</Link>
        <a href={`mailto:${site.email}`} style={{ color: "inherit", textDecoration: "none" }}>Contact</a>
      </span>
    </div>
    </div>
  );
}
