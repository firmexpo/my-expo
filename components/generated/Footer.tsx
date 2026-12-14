/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 20724: "footer"). Positions are in design pixels.
import type { CSSProperties } from "react";

export const FooterSize = { width: 1520, height: 289.93 } as const;

const base: CSSProperties = { position: "relative", width: 1520, height: 289.93, overflow: "hidden", background: "rgba(23,34,46,1.0)" };

export default function Footer({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ ...base, ...style }}>
    <div style={{ position: "absolute", left: 30, top: 0, width: 1460, height: 130.86 }}>
      <img src="/svg/gen/n20726.svg" alt="" aria-hidden draggable={false} style={{ position: "absolute", left: 0, top: 28.43, width: 329.64, height: 74 }} />
      <div style={{ position: "absolute", left: 1164, top: 46.93, width: 296, height: 37 }}>
        <img src="/svg/gen/n20741.svg" alt="" aria-hidden draggable={false} style={{ position: "absolute", left: 0, top: 1, width: 36, height: 36 }} />
        <p style={{ position: "absolute", left: 46, top: 0, width: 250, color: "rgba(255,255,255,1.0)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
          <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 400, letterSpacing: "0.08em" }}>{"info@firmexpo.com"}</span></span>
        </p>
      </div>
    </div>
    <div style={{ position: "absolute", left: 30, top: 130.86, width: 1460, height: 36 }}>
      <div style={{ position: "absolute", left: 91.5, top: 13.5, width: 1059, height: 0, borderTop: "9px solid rgba(236,116,10,1.0)", boxSizing: "content-box" }} />
      <img src="/svg/gen/n20746.svg" alt="" aria-hidden draggable={false} style={{ position: "absolute", left: 1180.5, top: 0, width: 188, height: 36 }} />
    </div>
    <img src="/svg/gen/n20757.svg" alt="" aria-hidden draggable={false} style={{ position: "absolute", left: 30, top: 166.86, width: 1460, height: 123.07 }} />
    </div>
  );
}
