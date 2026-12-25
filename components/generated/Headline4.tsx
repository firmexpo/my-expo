/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 24503: "intro-headline"). Positions are in design pixels.
import type { CSSProperties } from "react";
import Link from "next/link";

export const Headline4Size = { width: 653, height: 410 } as const;

const base: CSSProperties = { position: "relative", width: 653, height: 410 };

export default function Headline4({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ ...base, ...style }}>
      <p style={{ position: "absolute", left: 0, top: 0, width: 653, color: "rgba(0,0,0,1.0)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
        <span style={{ display: 'block', lineHeight: '62px' }}><span style={{ color: "var(--hero-lead-color)", fontSize: 40, fontWeight: 400, letterSpacing: "0.08em" }}>{"Live Convention & Summit"}</span></span>
        <span style={{ display: 'block', lineHeight: '77.5px' }}><span style={{ fontSize: 50, fontWeight: 700, letterSpacing: "0.08em" }}>{"Join your Interested "}</span></span>
        <span style={{ display: 'block', lineHeight: '77.5px' }}><span style={{ fontSize: 50, fontWeight: 700, letterSpacing: "0.08em" }}>{"Business "}</span><span style={{ color: "var(--hero-lead-color)", fontSize: 40, fontWeight: 400, letterSpacing: "0.08em" }}>{"Convention"}</span><span style={{ fontSize: 50, fontWeight: 700, letterSpacing: "0.08em" }}>{" and "}</span></span>
        <span style={{ display: 'block', lineHeight: '77.5px' }}><span style={{ color: "var(--hero-lead-color)", fontSize: 40, fontWeight: 400, letterSpacing: "0.08em" }}>{"Summit"}</span><span style={{ fontSize: 50, fontWeight: 700, letterSpacing: "0.08em" }}>{" streaming live."}</span></span>
      </p>
      <p style={{ position: "absolute", left: 0, top: 331, width: 653, color: "rgba(24,34,46,0.5)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
        <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 500, letterSpacing: "0.3em" }}>{"Steaming Brings you Ideas"}</span></span>
      </p>
      {/* <Link href="/demo" aria-label="Explore demo" style={{ display: "block", position: "absolute", left: 0, top: 398, width: 215, height: 53, background: "rgba(236,116,10,1.0)", boxSizing: "border-box", borderRight: "2px solid rgba(229,223,223,1.0)", borderBottom: "2px solid rgba(229,223,223,1.0)", overflow: "hidden", textDecoration: "none" }}>
      <p style={{ position: "absolute", left: 16, top: 10, width: 135, color: "rgba(255,255,255,1.0)", textAlign: "center", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
        <span style={{ display: 'block', lineHeight: '31px' }}><span style={{ fontSize: 20, fontWeight: 400 }}>{"Explore  Demo"}</span></span>
      </p>
      <img src="/svg/gen/n24508.svg" alt="Arrow pointing to the demo" aria-hidden draggable={false} style={{ position: "absolute", left: 157, top: 21.25, width: 40, height: 8.5 }} />
    </Link> */}
    </div>
  );
}
