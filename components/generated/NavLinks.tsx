/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 21230: "navlink"). Positions are in design pixels.
import type { CSSProperties } from "react";

export const NavLinksSize = { width: 228, height: 44 } as const;

const base: CSSProperties = { position: "relative", width: 228, height: 44 };

export default function NavLinks({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ ...base, ...style }}>
    <div style={{ position: "absolute", left: 0, top: -3, width: 71, height: 50, background: "rgba(217,217,217,0.0)", boxSizing: "border-box", borderBottom: "4px solid rgba(247,148,60,1.0)" }}>
      <p style={{ position: "absolute", left: 5, top: 5, width: 61, color: "rgba(0,0,0,1.0)", textAlign: "center", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
        <span style={{ display: 'block', lineHeight: '31px' }}><span style={{ fontSize: 20, fontWeight: 500, letterSpacing: "0.08em" }}>{"Home"}</span></span>
      </p>
    </div>
    <div style={{ position: "absolute", left: 133, top: -3, width: 95, height: 50, background: "rgba(217,217,217,0.0)", boxSizing: "border-box", borderBottom: "4px solid rgba(247,148,60,0.0)" }}>
      <p style={{ position: "absolute", left: 5, top: 5, width: 85, color: "rgba(0,0,0,1.0)", textAlign: "center", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
        <span style={{ display: 'block', lineHeight: '31px' }}><span style={{ fontSize: 20, fontWeight: 500, letterSpacing: "0.08em" }}>{"Contact"}</span></span>
      </p>
    </div>
    </div>
  );
}
