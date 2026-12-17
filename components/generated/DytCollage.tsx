/* eslint-disable @next/next/no-img-element */
// Generated from the FMXlive design file (node 20911: "Frame 19"). Positions are in design pixels.
import type { CSSProperties } from "react";

export const DytCollageSize = { width: 608, height: 812 } as const;

const base: CSSProperties = { position: "relative", width: 608, height: 812 };

export default function DytCollage({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ ...base, ...style }}>
    <div style={{ position: "absolute", left: 123.5, top: 160, width: 371.3, height: 648 }}>
      <div style={{ position: "absolute", left: 0, top: 384, width: 264, height: 264, borderRadius: "50%", background: "rgba(236,116,10,0.3)", filter: "blur(19px)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 356.94, height: 358.01, transform: "matrix(-0.99979,0.02027,-0.02027,-0.99979,371.302,357.941)", transformOrigin: "0 0" }}>
        <img src="/svg/gen/n20915.svg" alt="Orange exhibition display frame" aria-hidden draggable={false} style={{ position: "absolute", left: 0, top: 286.01, width: 72, height: 72 }} />
        <div style={{ position: "absolute", left: 18.57, top: 0, width: 338.12, height: 317, borderRadius: "12px", background: "rgba(236,116,10,1.0)" }} />
        <div style={{ position: "absolute", left: 18.82, top: 0.39, width: 338.12, height: 317 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 338.12, height: 317, WebkitMaskImage: "url(/svg/gen/mask-20918.svg)", maskImage: "url(/svg/gen/mask-20918.svg)", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "0px 0px", maskPosition: "0px 0px", WebkitMaskSize: "338.12px 317px", maskSize: "338.12px 317px" }}>
            <img src="/svg/gen/n20919.svg" alt="Orange exhibition display accent" aria-hidden draggable={false} style={{ position: "absolute", left: -19.25, top: 286, width: 72, height: 72 }} />
          </div>
        </div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 19.5, top: -4, width: 370, height: 347 }}>
      <img src="/images/dont-you-think-1.png" alt="Engineer in a hard hat operating machinery on a factory floor" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
    </div>
    <div style={{ position: "absolute", left: 257.91, top: 385, width: 380, height: 356 }}>
      <img src="/images/dont-you-think-2.png" alt="Two engineers inspecting a manufactured part in a machine shop" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
    </div>
    </div>
  );
}
