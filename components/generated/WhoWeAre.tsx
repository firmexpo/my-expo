/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 20936: "who we are"). Positions are in design pixels.
import type { CSSProperties } from "react";

export const WhoWeAreSize = { width: 1513, height: 924 } as const;

const base: CSSProperties = { position: "relative", width: 1513, height: 924 };

export default function WhoWeAre({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ ...base, ...style }}>
    <p style={{ position: "absolute", left: 278, top: 381, width: 663, color: "rgba(0,0,0,1.0)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
      <span style={{ display: 'block', lineHeight: '55.8px' }}><span style={{ fontSize: 36, fontWeight: 600, letterSpacing: "0.08em" }}>{"FirmExpo"}</span><span style={{ fontSize: 24, fontWeight: 400, letterSpacing: "0.08em" }}>{" is a digital exposition platform: one "}</span></span>
      <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 400, letterSpacing: "0.08em" }}>{"stage where companies present what they've built, "}</span></span>
      <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 400, letterSpacing: "0.08em" }}>{"where they're headed, and what they stand for \u2014 "}</span></span>
      <span style={{ display: 'block', lineHeight: '37.2px' }}><span style={{ fontSize: 24, fontWeight: 400, letterSpacing: "0.08em" }}>{"to the people who should be watching."}</span></span>
    </p>
    <div style={{ position: "absolute", left: 941, top: 49, width: 691, height: 995 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 691, height: 995, WebkitMaskImage: "url(/svg/gen/mask-20939.svg)", maskImage: "url(/svg/gen/mask-20939.svg)", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "0px 0px", maskPosition: "0px 0px", WebkitMaskSize: "691px 995px", maskSize: "691px 995px" }}>
        <div style={{ position: "absolute", left: -16.87, top: 469.11, width: 692, height: 527 }}>
          <img src="/images/who-we-are-2.png" alt="Robotic arm tending a CNC machine in an automated factory" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
        </div>
        <div style={{ position: "absolute", left: -16.87, top: -18, width: 692, height: 764 }}>
          <img src="/images/who-we-are-1.png" alt="Precision CNC cutting tools on a manufacturing production line" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
        </div>
      </div>
    </div>
    <p style={{ position: "absolute", left: 32, top: 301, width: 206, color: "rgba(236,116,10,1.0)", textAlign: "left", whiteSpace: "nowrap", fontFamily: "var(--font-laila)", margin: 0 }}>
      <span style={{ display: 'block', lineHeight: '49.6px' }}><span style={{ fontSize: 32, fontWeight: 400, letterSpacing: "0.08em" }}>{"Who We Are"}</span></span>
    </p>
    </div>
  );
}
