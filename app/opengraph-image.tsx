import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/lib/site";

export const alt = `${site.name} — ${site.tagline}: digital showcase, industry library, industrial events, live summits, dealer connections and community.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "node_modules/@fontsource/laila/files");

export default function OpengraphImage() {
  const lailaRegular = readFileSync(join(fontDir, "laila-latin-400-normal.woff"));
  const lailaBold = readFileSync(join(fontDir, "laila-latin-700-normal.woff"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: site.backgroundColor,
          padding: "72px 80px",
          fontFamily: "Laila",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 60,
              height: 60,
              borderRadius: 14,
              background: "#17222e",
            }}
          >
            <div style={{ width: 26, height: 36, background: site.themeColor }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: "#000000",
                letterSpacing: "0.04em",
              }}
            >
              {site.name}
            </div>
            <div
              style={{
                fontSize: 18,
                color: site.themeColor,
                letterSpacing: "0.22em",
              }}
            >
              DIGITAL EXPOSITION
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              color: site.themeColor,
              lineHeight: 1.05,
            }}
          >
            Your business,
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              color: "#000000",
              lineHeight: 1.05,
            }}
          >
            on display.
          </div>
          <div
            style={{
              marginTop: 30,
              fontSize: 28,
              color: "#17222e",
              maxWidth: 940,
              lineHeight: 1.35,
            }}
          >
            Showcase innovations, explore industries, find industrial events,
            and connect with dealers worldwide.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              width: 180,
              height: 8,
              borderRadius: 4,
              background: site.themeColor,
            }}
          />
          <div style={{ fontSize: 24, color: "#17222e" }}>
            {site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Laila", data: lailaRegular, style: "normal", weight: 400 },
        { name: "Laila", data: lailaBold, style: "normal", weight: 700 },
      ],
    }
  );
}
