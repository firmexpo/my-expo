/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 20855: "Frame 18"). Positions are in design pixels.
import type { CSSProperties } from "react";

export const WhyCollageSize = { width: 613.68, height: 742 } as const;

const base: CSSProperties = { position: "relative", width: 613.68, height: 742 };

export default function WhyCollage({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ ...base, ...style }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 613.68, height: 557.64, transform: "matrix(-1.0,0.0,0.0,1.0,644.179,-4.0)", transformOrigin: "0 0", filter: "blur(5px)" }}>
      <div style={{ position: "absolute", left: 595.68, top: 94, width: 18, height: 148, background: "rgba(217,217,217,1.0)" }} />
      <div style={{ position: "absolute", left: 529.68, top: 94, width: 51, height: 41, background: "rgba(217,217,217,1.0)" }} />
      <img src="/svg/gen/n20859.svg" alt="Faded industrial exhibition illustration" aria-hidden draggable={false} style={{ position: "absolute", left: 0, top: 0, width: 423.68, height: 557.64, opacity: 0.44 }} />
    </div>
    <div style={{ position: "absolute", left: 0, top: 0, width: 467, height: 483, transform: "matrix(-1.0,0.0,0.0,1.0,554.5,255.0)", transformOrigin: "0 0", borderRadius: "220px 220px 0px 0px", background: "rgba(236,116,10,1.0)" }} />
    <div style={{ position: "absolute", left: 69.5, top: 238, width: 467, height: 483 }}>
      <img src="/images/why-building.png" alt="Automated robotic production line inside a factory" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
    </div>
    <div style={{ position: "absolute", left: -19.5, top: 532, width: 219, height: 94 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 219, height: 94, transform: "matrix(-1.0,0.0,0.0,1.0,219.0,0.0)", transformOrigin: "0 0", borderRadius: "50px 0px 0px 50px", background: "rgba(255,255,255,1.0)", boxShadow: "0px 10px 5px 0px rgba(236,116,10,0.2)" }} />
      <div style={{ position: "absolute", left: 11, top: 10, width: 195, height: 74 }}>
        <p style={{ position: "absolute", left: 0, top: 0, width: 195, color: "rgba(0,0,0,1.0)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
          <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0.08em" }}>{"Your Business"}</span></span>
        </p>
        <p style={{ position: "absolute", left: 0, top: 37, width: 149, color: "rgba(0,0,0,1.0)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
          <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0.08em" }}>{"On Display"}</span></span>
        </p>
      </div>
    </div>
    </div>
  );
}
