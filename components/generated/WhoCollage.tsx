/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 20938: "Mask group").
import type { CSSProperties } from "react";

export const WhoCollageSize = { width: 691, height: 995 } as const;

export default function WhoCollage({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ position: "relative", width: 691, height: 995, ...style }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 691, height: 995 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 691, height: 995, WebkitMaskImage: "url(/svg/gen/mask-20939.svg)", maskImage: "url(/svg/gen/mask-20939.svg)", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "0px 0px", maskPosition: "0px 0px", WebkitMaskSize: "691px 995px", maskSize: "691px 995px" }}>
        <div style={{ position: "absolute", left: -16.87, top: 469.11, width: 692, height: 527 }}>
          <img src="/images/who-we-are-2.png" alt="Robotic arm tending a CNC machine in an automated factory" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
        </div>
        <div style={{ position: "absolute", left: -16.87, top: -18, width: 692, height: 764 }}>
          <img src="/images/who-we-are-1.png" alt="Precision CNC cutting tools on a manufacturing production line" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
        </div>
      </div>
    </div>
    </div>
  );
}
